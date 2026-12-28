
import { Cart } from "../models/cart.model.js";
import { Order } from "../models/order.model.js";
import { Product } from "../models/product.model.js";
import axios from "axios";
import crypto from "node:crypto";

const KHALTI_SECRET_KEY = process.env.KHALTI_SECRET_KEY;

const ESEWA_PRODUCT_CODE = process.env.ESEWA_PRODUCT_CODE;
const ESEWA_SECRET_KEY = process.env.ESEWA_SECRET_KEY;
const ESEWA_FORM_URL = process.env.ESEWA_FORM_URL;
const ESEWA_STATUS_URL = process.env.ESEWA_STATUS_URL;

const FRONTEND_URL =
  process.env.FRONTEND_URL || "http://localhost:5173";

// ======================================
// COMMON HELPERS
// ======================================

const generateEsewaSignature = (message) => {
  return crypto
    .createHmac("sha256", ESEWA_SECRET_KEY)
    .update(message)
    .digest("base64");
};

const verifyEsewaSignature = (payload) => {
  if (!payload.signed_field_names || !payload.signature) {
    return false;
  }

  const signedFields = payload.signed_field_names.split(",");

  const requiredFields = [
    "status",
    "total_amount",
    "transaction_uuid",
    "product_code",
  ];

  if (!requiredFields.every((field) => signedFields.includes(field))) {
    return false;
  }

  const message = signedFields
    .map((field) => `${field}=${payload[field]}`)
    .join(",");

  const expectedSignature = generateEsewaSignature(message);

  const expectedBuffer = Buffer.from(expectedSignature);
  const receivedBuffer = Buffer.from(payload.signature);

  return (
    expectedBuffer.length === receivedBuffer.length &&
    crypto.timingSafeEqual(expectedBuffer, receivedBuffer)
  );
};

const normalizeAmount = (value) => {
  return Number(String(value).replace(/,/g, ""));
};

const validateDeliveryInfo = (deliveryInfo) => {
  if (!deliveryInfo || typeof deliveryInfo !== "object") {
    return null;
  }

  const cleanInfo = {
    name: String(deliveryInfo.name || "").trim(),
    phone: String(deliveryInfo.phone || "").trim(),
    city: String(deliveryInfo.city || "").trim(),
    address: String(deliveryInfo.address || "").trim(),
    instructions: String(deliveryInfo.instructions || "").trim(),
  };

  if (
    !cleanInfo.name ||
    !cleanInfo.phone ||
    !cleanInfo.city ||
    !cleanInfo.address
  ) {
    return null;
  }

  if (cleanInfo.phone.length < 7 || cleanInfo.phone.length > 20) {
    return null;
  }

  return cleanInfo;
};

// ======================================
// CART HELPERS
// ======================================

const getSelectedCartItems = async (userId, selectedProductIds) => {
  if (
    !Array.isArray(selectedProductIds) ||
    selectedProductIds.length === 0
  ) {
    throw new Error("Please select at least one product to checkout.");
  }

  const selectedIds = selectedProductIds.map((id) => String(id));

  if (new Set(selectedIds).size !== selectedIds.length) {
    throw new Error("Duplicate product selections are not allowed.");
  }

  const cart = await Cart.findOne({ userId });

  if (!cart || !cart.items || cart.items.length === 0) {
    throw new Error("Your cart is empty.");
  }

  const selectedItems = cart.items.filter((item) =>
    selectedIds.includes(String(item.productId))
  );

  if (selectedItems.length !== selectedIds.length) {
    throw new Error(
      "Some selected products are no longer in your cart. Please refresh your cart."
    );
  }

  const amount = selectedItems.reduce(
    (sum, item) => sum + Number(item.price) * Number(item.quantity),
    0
  );

  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error("Invalid order amount.");
  }

  return { cart, selectedItems, amount };
};

const makeOrderItems = (items) => {
  return items.map((item) => ({
    productId: item.productId,
    name: item.name,
    price: item.price,
    quantity: item.quantity,
    image: item.image,
    totalPrice: Number(item.price) * Number(item.quantity),
  }));
};

const removePurchasedItems = async (order) => {
  const purchasedIds = new Set(
    order.items.map((item) => String(item.productId))
  );

  const cart = await Cart.findOne({ userId: order.userId });

  if (!cart) return;

  cart.items = cart.items.filter(
    (item) => !purchasedIds.has(String(item.productId))
  );

  await cart.save();
};

// ======================================
// STOCK MANAGEMENT
// ======================================

// Reserve stock when an order is created.
// Conditional updates prevent stock from becoming negative.
const reserveOrderStock = async (order) => {
  if (order.stockDeducted) {
    return;
  }

  const reservedItems = [];

  try {
    for (const item of order.items) {
      const quantity = Number(item.quantity);

      if (!Number.isInteger(quantity) || quantity <= 0) {
        throw new Error(`Invalid quantity for ${item.name}.`);
      }

      const result = await Product.updateOne(
        {
          _id: item.productId,
          stock: { $gte: quantity },
        },
        {
          $inc: { stock: -quantity },
        }
      );

      if (result.modifiedCount !== 1) {
        throw new Error(
          `Insufficient stock for "${item.name}". Please update your cart.`
        );
      }

      reservedItems.push(item);
    }

    // Mark the order only after all its items are reserved.
    const updatedOrder = await Order.updateOne(
      {
        _id: order._id,
        stockDeducted: false,
      },
      {
        $set: { stockDeducted: true },
      }
    );

    if (updatedOrder.modifiedCount !== 1) {
      throw new Error("Could not confirm stock reservation.");
    }

    order.stockDeducted = true;
  } catch (error) {
    // Return any stock already reserved if a later item fails.
    for (const item of reservedItems) {
      await Product.updateOne(
        { _id: item.productId },
        { $inc: { stock: Number(item.quantity) } }
      );
    }

    throw error;
  }
};

// Restore stock only once for an order.
const restoreOrderStock = async (order) => {
  const claimedOrder = await Order.findOneAndUpdate(
    {
      _id: order._id,
      stockDeducted: true,
    },
    {
      $set: { stockDeducted: false },
    },
    { new: true }
  );

  // Already restored or never reserved.
  if (!claimedOrder) {
    return;
  }

  for (const item of claimedOrder.items) {
    const result = await Product.updateOne(
      { _id: item.productId },
      { $inc: { stock: Number(item.quantity) } }
    );

    if (result.matchedCount !== 1) {
      throw new Error(
        `Could not restore stock for "${item.name}". Product not found.`
      );
    }
  }
};

// Mark a pending payment as failed and restore its reserved stock.
const failOrderPayment = async (order) => {
  if (order.status !== "pending") {
    return;
  }

  await restoreOrderStock(order);

  order.status = "failed";
  await order.save();
};

// Create an order and reserve its stock.
const createOrderWithStock = async (orderData) => {
  const order = await Order.create(orderData);

  try {
    await reserveOrderStock(order);
    return order;
  } catch (error) {
    await Order.deleteOne({ _id: order._id });
    throw error;
  }
};

// ======================================
// KHALTI PAYMENT INITIATION
// ======================================

export const khaltiPayment = async (req, res) => {
  try {
    if (!KHALTI_SECRET_KEY) {
      return res.status(500).json({
        success: false,
        message: "Payment gateway is not configured.",
      });
    }

    const userId = req.user._id;
    const { selectedProductIds, deliveryInfo } = req.body;

    const cleanDeliveryInfo = validateDeliveryInfo(deliveryInfo);

    if (!cleanDeliveryInfo) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid delivery details.",
      });
    }

    const { selectedItems, amount } = await getSelectedCartItems(
      userId,
      selectedProductIds
    );

    const amountInPaisa = Math.round(amount * 100);

    if (amountInPaisa < 100) {
      return res.status(400).json({
        success: false,
        message: "Minimum amount should be at least 1 NPR.",
      });
    }

    const firstItem = selectedItems[0];

    const productName =
      selectedItems.length === 1
        ? firstItem.name
        : `${firstItem.name} and ${selectedItems.length - 1} more item(s)`;

    const purchaseOrderId = `ORDER_${Date.now()}_${crypto
      .randomBytes(3)
      .toString("hex")}`;

    const payload = {
      return_url: `${FRONTEND_URL}/paymentsuccess`,
      website_url: FRONTEND_URL,
      amount: amountInPaisa,
      purchase_order_id: purchaseOrderId,
      purchase_order_name: productName,
      customer_info: {
        name: cleanDeliveryInfo.name,
        email: req.user.email || "customer@example.com",
        phone: cleanDeliveryInfo.phone,
      },
    };

    const response = await axios.post(
      "https://dev.khalti.com/api/v2/epayment/initiate/",
      payload,
      {
        headers: {
          Authorization: `Key ${KHALTI_SECRET_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    await createOrderWithStock({
      userId,
      items: makeOrderItems(selectedItems),
      totalAmount: amount,
      deliveryInfo: cleanDeliveryInfo,
      status: "pending",
      orderStatus: "pending",
      paymentMethod: "khalti",
      pidx: response.data.pidx,
      purchaseOrderId,
    });

    return res.json({
      success: true,
      data: response.data,
    });
  } catch (error) {
    console.error("Khalti payment error:", {
      status: error.response?.status,
      data: error.response?.data,
      message: error.message,
    });

    const statusCode = error.response?.status || 400;

    return res.status(statusCode).json({
      success: false,
      message:
        error.response?.data?.detail ||
        error.response?.data?.message ||
        error.message ||
        "Payment initiation failed.",
    });
  }
};

// ======================================
// VERIFY KHALTI PAYMENT
// ======================================

export const verifyKhaltiPayment = async (req, res) => {
  try {
    if (!KHALTI_SECRET_KEY) {
      return res.status(500).json({
        success: false,
        message: "Payment gateway is not configured.",
      });
    }

    const { pidx } = req.body;

    if (!pidx) {
      return res.status(400).json({
        success: false,
        message: "Invalid input - pidx required.",
      });
    }

    const order = await Order.findOne({
      pidx,
      userId: req.user._id,
      paymentMethod: "khalti",
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Matching Khalti order was not found.",
      });
    }

    const response = await axios.post(
      "https://dev.khalti.com/api/v2/epayment/lookup/",
      { pidx },
      {
        headers: {
          Authorization: `Key ${KHALTI_SECRET_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    const result = response.data;

    if (result.status === "Completed") {
      if (order.status === "failed" || order.orderStatus === "cancelled") {
        return res.status(400).json({
          success: false,
          message: "This order is no longer active.",
        });
      }

      if (order.status !== "completed") {
        order.status = "completed";
        order.paidAt = new Date();
        order.transactionId = result.transaction_id;

        await order.save();
        await removePurchasedItems(order);
      }

      return res.json({
        success: true,
        message: "Payment verified successfully.",
        data: result,
        order,
      });
    }

    if (
      ["User canceled", "Expired", "Refunded"].includes(result.status) &&
      order.status === "pending"
    ) {
      await failOrderPayment(order);
    }

    return res.json({
      success: false,
      message: `Payment not completed. Status: ${result.status}`,
      data: result,
    });
  } catch (error) {
    console.error("Khalti verification error:", {
      status: error.response?.status,
      data: error.response?.data,
      message: error.message,
    });

    return res.status(error.response?.status || 500).json({
      success: false,
      message:
        error.response?.data?.detail ||
        error.response?.data?.message ||
        error.message ||
        "Payment verification failed.",
    });
  }
};

// ======================================
// ESEWA PAYMENT INITIATION
// ======================================

export const esewaPayment = async (req, res) => {
  try {
    if (
      !ESEWA_PRODUCT_CODE ||
      !ESEWA_SECRET_KEY ||
      !ESEWA_FORM_URL ||
      !ESEWA_STATUS_URL
    ) {
      return res.status(500).json({
        success: false,
        message: "eSewa payment gateway is not configured.",
      });
    }

    const userId = req.user._id;
    const { selectedProductIds, deliveryInfo } = req.body;

    const cleanDeliveryInfo = validateDeliveryInfo(deliveryInfo);

    if (!cleanDeliveryInfo) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid delivery details.",
      });
    }

    const { selectedItems, amount } = await getSelectedCartItems(
      userId,
      selectedProductIds
    );

    const amountString = amount.toFixed(2);
    const zeroAmount = "0";

    const transactionUuid = `GADGETHUB-${Date.now()}-${crypto
      .randomBytes(3)
      .toString("hex")}`;

    const totalAmount = amountString;

    const signedFieldNames =
      "total_amount,transaction_uuid,product_code";

    const signatureMessage =
      `total_amount=${totalAmount},` +
      `transaction_uuid=${transactionUuid},` +
      `product_code=${ESEWA_PRODUCT_CODE}`;

    const signature = generateEsewaSignature(signatureMessage);

    const formData = {
      amount: amountString,
      tax_amount: zeroAmount,
      total_amount: totalAmount,
      transaction_uuid: transactionUuid,
      product_code: ESEWA_PRODUCT_CODE,
      product_service_charge: zeroAmount,
      product_delivery_charge: zeroAmount,
      success_url: `${FRONTEND_URL}/paymentsuccess?gateway=esewa`,
      failure_url: `${FRONTEND_URL}/paymentsuccess?gateway=esewa&failed=1`,
      signed_field_names: signedFieldNames,
      signature,
    };

    await createOrderWithStock({
      userId,
      items: makeOrderItems(selectedItems),
      totalAmount: amount,
      deliveryInfo: cleanDeliveryInfo,
      status: "pending",
      orderStatus: "pending",
      paymentMethod: "esewa",
      purchaseOrderId: transactionUuid,
    });

    return res.json({
      success: true,
      formUrl: ESEWA_FORM_URL,
      formData,
    });
  } catch (error) {
    console.error("eSewa payment initiation error:", error);

    return res.status(400).json({
      success: false,
      message: error.message || "eSewa payment initiation failed.",
    });
  }
};

// ======================================
// VERIFY ESEWA PAYMENT
// ======================================

export const verifyEsewaPayment = async (req, res) => {
  try {
    if (
      !ESEWA_PRODUCT_CODE ||
      !ESEWA_SECRET_KEY ||
      !ESEWA_STATUS_URL
    ) {
      return res.status(500).json({
        success: false,
        message: "eSewa payment gateway is not configured.",
      });
    }

    const { data } = req.body;

    if (!data) {
      return res.status(400).json({
        success: false,
        message: "eSewa payment response is missing.",
      });
    }

    let decodedData;

    try {
      const base64Data = String(data).replace(/ /g, "+");

      decodedData = JSON.parse(
        Buffer.from(base64Data, "base64").toString("utf8")
      );
    } catch {
      return res.status(400).json({
        success: false,
        message: "Invalid eSewa payment response.",
      });
    }

    if (!verifyEsewaSignature(decodedData)) {
      return res.status(400).json({
        success: false,
        message: "Invalid eSewa payment signature.",
      });
    }

    if (decodedData.product_code !== ESEWA_PRODUCT_CODE) {
      return res.status(400).json({
        success: false,
        message: "Invalid eSewa product code.",
      });
    }

    const transactionUuid = decodedData.transaction_uuid;

    const order = await Order.findOne({
      userId: req.user._id,
      purchaseOrderId: transactionUuid,
      paymentMethod: "esewa",
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Matching eSewa order was not found.",
      });
    }

    if (decodedData.status !== "COMPLETE") {
      if (order.status === "pending") {
        await failOrderPayment(order);
      }

      return res.json({
        success: false,
        message: "eSewa payment was not completed.",
      });
    }

    const returnedAmount = normalizeAmount(decodedData.total_amount);

    if (
      !Number.isFinite(returnedAmount) ||
      Math.abs(returnedAmount - order.totalAmount) > 0.01
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment amount does not match the order.",
      });
    }

    // Confirm payment directly with eSewa.
    const statusResponse = await axios.get(ESEWA_STATUS_URL, {
      params: {
        product_code: ESEWA_PRODUCT_CODE,
        total_amount: decodedData.total_amount,
        transaction_uuid: transactionUuid,
      },
    });

    const result = statusResponse.data;

    if (
      result.status !== "COMPLETE" ||
      result.product_code !== ESEWA_PRODUCT_CODE ||
      result.transaction_uuid !== transactionUuid ||
      !Number.isFinite(normalizeAmount(result.total_amount)) ||
      Math.abs(
        normalizeAmount(result.total_amount) - order.totalAmount
      ) > 0.01
    ) {
      if (
        ["NOT_FOUND", "CANCELED"].includes(result.status) &&
        order.status === "pending"
      ) {
        await failOrderPayment(order);
      }

      return res.json({
        success: false,
        message: `eSewa payment is not confirmed. Status: ${result.status}`,
        data: result,
      });
    }

    if (order.status === "failed" || order.orderStatus === "cancelled") {
      return res.status(400).json({
        success: false,
        message: "This order is no longer active.",
      });
    }

    if (order.status !== "completed") {
      order.status = "completed";
      order.paidAt = new Date();

      order.transactionId =
        result.ref_id || decodedData.transaction_code;

      await order.save();
      await removePurchasedItems(order);
    }

    return res.json({
      success: true,
      message: "eSewa payment verified successfully.",
      data: result,
      order,
    });
  } catch (error) {
    console.error("eSewa payment verification error:", {
      status: error.response?.status,
      data: error.response?.data,
      message: error.message,
    });

    return res.status(500).json({
      success: false,
      message:
        error.response?.data?.message ||
        error.message ||
        "eSewa payment verification failed.",
    });
  }
};

// ======================================
// CASH ON DELIVERY
// ======================================

export const createCodOrder = async (req, res) => {
  try {
    const userId = req.user._id;
    const { selectedProductIds, deliveryInfo } = req.body;

    const cleanDeliveryInfo = validateDeliveryInfo(deliveryInfo);

    if (!cleanDeliveryInfo) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid delivery details.",
      });
    }

    const { selectedItems, amount } = await getSelectedCartItems(
      userId,
      selectedProductIds
    );

    const order = await createOrderWithStock({
      userId,
      items: makeOrderItems(selectedItems),
      totalAmount: amount,
      deliveryInfo: cleanDeliveryInfo,
      status: "pending",
      orderStatus: "pending",
      paymentMethod: "cod",
    });

    await removePurchasedItems(order);

    return res.status(201).json({
      success: true,
      message: "Your COD order has been placed successfully.",
      order,
    });
  } catch (error) {
    console.error("COD order error:", error);

    return res.status(400).json({
      success: false,
      message: error.message || "Could not place your COD order.",
    });
  }
};
