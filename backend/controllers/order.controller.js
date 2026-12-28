
import { Order } from "../models/order.model.js";
import { Product } from "../models/product.model.js";
import { User } from "../models/user.model.js";
import { sendOrderStatusEmail } from "../utils/sendEmail.js";

// Helper: Get the start of the current day in Nepal time.
const getNepalDayStart = (date = new Date()) => {
  const nepalOffset = 5 * 60 + 45;
  const shiftedDate = new Date(
    date.getTime() + nepalOffset * 60 * 1000
  );

  shiftedDate.setUTCHours(0, 0, 0, 0);

  return new Date(
    shiftedDate.getTime() - nepalOffset * 60 * 1000
  );
};

// Restore stock when an order is cancelled.
const cancelOrderAndRestoreStock = async (order, previousStatus) => {
  const changedAt = new Date();

  // Claim the cancellation so the same order cannot normally
  // restore its stock twice.
  const updatedOrder = await Order.findOneAndUpdate(
    {
      _id: order._id,
      orderStatus: previousStatus,
      stockDeducted: true,
    },
    {
      $set: {
        orderStatus: "cancelled",
        stockDeducted: false,
      },
      $push: {
        orderStatusHistory: {
          status: "cancelled",
          changedAt,
        },
      },
    },
    { new: true }
  );

  if (!updatedOrder) {
    throw new Error(
      "Order was already updated. Please refresh and try again."
    );
  }

  const restoredItems = [];

  try {
    for (const item of updatedOrder.items) {
      const quantity = Number(item.quantity);

      if (!Number.isInteger(quantity) || quantity <= 0) {
        throw new Error(
          `Invalid quantity for product "${item.name}".`
        );
      }

      const result = await Product.updateOne(
        { _id: item.productId },
        { $inc: { stock: quantity } }
      );

      if (result.matchedCount !== 1) {
        throw new Error(
          `Could not restore stock for "${item.name}". Product not found.`
        );
      }

      restoredItems.push(item);
    }

    return updatedOrder;
  } catch (error) {
    // Reverse stock changes already made if a later item fails.
    for (const item of restoredItems) {
      try {
        await Product.updateOne(
          { _id: item.productId },
          { $inc: { stock: -Number(item.quantity) } }
        );
      } catch (rollbackError) {
        console.error("Stock rollback error:", rollbackError);
      }
    }

    // Attempt to return the order to its previous state.
    try {
      await Order.updateOne(
        {
          _id: order._id,
          orderStatus: "cancelled",
          stockDeducted: false,
        },
        {
          $set: {
            orderStatus: previousStatus,
            stockDeducted: true,
          },
          $pull: {
            orderStatusHistory: {
              status: "cancelled",
              changedAt,
            },
          },
        }
      );
    } catch (rollbackError) {
      console.error("Order rollback error:", rollbackError);
    }

    throw error;
  }
};

// GET /api/orders/my-orders
export const getMyOrders = async (req, res) => {
  try {
    const userId = req.user._id;

    const orders = await Order.find({ userId }).sort({
      createdAt: -1,
    });

    return res.status(200).json({
      success: true,
      orders,
    });
  } catch (error) {
    console.error("Get my orders error:", error);

    return res.status(500).json({
      success: false,
      message: "Error fetching orders",
      error: error.message,
    });
  }
};

// GET /api/orders/:id
export const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    const isOwner =
      order.userId.toString() === req.user._id.toString();

    const isAdmin = req.user.role === "admin";

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to view this order",
      });
    }

    return res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    console.error("Get order by id error:", error);

    return res.status(500).json({
      success: false,
      message: "Error fetching order",
      error: error.message,
    });
  }
};

// GET /api/orders
export const adminGetAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("userId", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      orders,
    });
  } catch (error) {
    console.error("Admin get all orders error:", error);

    return res.status(500).json({
      success: false,
      message: "Error fetching orders",
      error: error.message,
    });
  }
};

// PATCH /api/orders/:id/status
// Updates fulfillment status and restores stock on cancellation.
export const updateOrderStatus = async (req, res) => {
  try {
    const { orderStatus } = req.body;

    const allowed = [
      "pending",
      "processing",
      "delivered",
      "cancelled",
    ];

    if (!orderStatus || !allowed.includes(orderStatus)) {
      return res.status(400).json({
        success: false,
        message: `orderStatus must be one of: ${allowed.join(", ")}`,
      });
    }

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    const previousStatus = order.orderStatus || "pending";

    if (previousStatus === orderStatus) {
      return res.status(200).json({
        success: true,
        message: "Order already has this status.",
        order,
        notificationSent: null,
      });
    }

    const allowedTransitions = {
      pending: ["processing", "cancelled"],
      processing: ["delivered", "cancelled"],
      delivered: [],
      cancelled: [],
    };

    if (!allowedTransitions[previousStatus]?.includes(orderStatus)) {
      return res.status(400).json({
        success: false,
        message: `Cannot change order status from ${previousStatus} to ${orderStatus}.`,
      });
    }

    let updatedOrder;

    if (orderStatus === "cancelled" && order.stockDeducted) {
      // Restore reserved stock when cancelling an order.
      updatedOrder = await cancelOrderAndRestoreStock(
        order,
        previousStatus
      );
    } else {
      // Normal status update; no stock change.
      updatedOrder = await Order.findOneAndUpdate(
        {
          _id: order._id,
          orderStatus: previousStatus,
        },
        {
          $set: {
            orderStatus,
          },
          $push: {
            orderStatusHistory: {
              status: orderStatus,
              changedAt: new Date(),
            },
          },
        },
        { new: true }
      );

      if (!updatedOrder) {
        return res.status(409).json({
          success: false,
          message: "Order was already updated. Please refresh.",
        });
      }
    }

    let notificationSent = false;
    let notificationMessage =
      "Order updated, but email notification failed.";

    try {
      const customer = await User.findById(
        updatedOrder.userId
      ).select("name email");

      if (!customer?.email) {
        throw new Error("Customer email not found.");
      }

      await sendOrderStatusEmail(
        customer.email,
        customer.name,
        updatedOrder.purchaseOrderId ||
          updatedOrder._id.toString(),
        orderStatus
      );

      notificationSent = true;
      notificationMessage = "Customer email notification sent.";
    } catch (emailError) {
      console.error("Order notification failed:", emailError);
    }

    return res.status(200).json({
      success: true,
      message:
        orderStatus === "cancelled" && order.stockDeducted
          ? "Order cancelled and stock restored successfully."
          : "Order status updated successfully.",
      order: updatedOrder,
      notificationSent,
      notificationMessage,
    });
  } catch (error) {
    console.error("Update order status error:", error);

    return res.status(500).json({
      success: false,
      message: "Error updating order status",
      error: error.message,
    });
  }
};

// ADMIN ANALYTICS
export const getAdminAnalytics = async (req, res) => {
  try {
    const requestedPeriod = Number(req.query.period) || 30;
    const allowedPeriods = [7, 30, 90, 365];

    const period = allowedPeriods.includes(requestedPeriod)
      ? requestedPeriod
      : 30;

    // Nepal calendar-day boundaries.
    const todayStart = getNepalDayStart();

    const tomorrowStart = new Date(
      todayStart.getTime() + 24 * 60 * 60 * 1000
    );

    const sevenDaysStart = new Date(
      todayStart.getTime() - 6 * 24 * 60 * 60 * 1000
    );

    const periodStart = new Date(
      todayStart.getTime() -
        (period - 1) * 24 * 60 * 60 * 1000
    );

    // Orders created during the selected analytics period.
    const dateFilter = {
      createdAt: {
        $gte: periodStart,
        $lt: tomorrowStart,
      },
    };

    // Use actual payment date where available.
    // Older completed orders fall back to createdAt.
    const paidDatePipeline = [
      {
        $match: {
          status: "completed",
        },
      },
      {
        $addFields: {
          effectivePaidAt: {
            $ifNull: ["$paidAt", "$createdAt"],
          },
        },
      },
    ];

    const paidPeriodPipeline = [
      ...paidDatePipeline,
      {
        $match: {
          effectivePaidAt: {
            $gte: periodStart,
            $lt: tomorrowStart,
          },
        },
      },
    ];

    const [
      totalOrders,
      todayOrders,
      paidStats,
      todayCollectionResult,
      last7DaysCollectionResult,
      todaySalesResult,
      pendingCollectionResult,
      cancelledOrders,
      salesTrend,
      topProducts,
      categorySales,
      paymentBreakdown,
      fulfillmentBreakdown,
      newCustomers,
      topCustomers,
    ] = await Promise.all([
      // Total orders created during selected period.
      Order.countDocuments(dateFilter),

      // Orders placed today.
      Order.countDocuments({
        createdAt: {
          $gte: todayStart,
          $lt: tomorrowStart,
        },
      }),

      // Revenue and paid orders based on payment date.
      Order.aggregate([
        ...paidPeriodPipeline,
        {
          $group: {
            _id: null,
            paidRevenue: {
              $sum: "$totalAmount",
            },
            paidOrders: {
              $sum: 1,
            },
          },
        },
      ]),

      // Money actually collected today.
      Order.aggregate([
        ...paidDatePipeline,
        {
          $match: {
            effectivePaidAt: {
              $gte: todayStart,
              $lt: tomorrowStart,
            },
          },
        },
        {
          $group: {
            _id: null,
            total: {
              $sum: "$totalAmount",
            },
            orders: {
              $sum: 1,
            },
          },
        },
      ]),

      // Money collected over the last 7 calendar days.
      Order.aggregate([
        ...paidDatePipeline,
        {
          $match: {
            effectivePaidAt: {
              $gte: sevenDaysStart,
              $lt: tomorrowStart,
            },
          },
        },
        {
          $group: {
            _id: null,
            total: {
              $sum: "$totalAmount",
            },
            orders: {
              $sum: 1,
            },
          },
        },
      ]),

      // Sales from orders placed today, excluding cancelled orders.
      Order.aggregate([
        {
          $match: {
            createdAt: {
              $gte: todayStart,
              $lt: tomorrowStart,
            },
            orderStatus: {
              $ne: "cancelled",
            },
          },
        },
        {
          $group: {
            _id: null,
            total: {
              $sum: "$totalAmount",
            },
            orders: {
              $sum: 1,
            },
          },
        },
      ]),

      // Unpaid amount from non-cancelled orders.
      Order.aggregate([
        {
          $match: {
            status: "pending",
            orderStatus: {
              $ne: "cancelled",
            },
          },
        },
        {
          $group: {
            _id: null,
            total: {
              $sum: "$totalAmount",
            },
            orders: {
              $sum: 1,
            },
          },
        },
      ]),

      // Cancelled orders created during selected period.
      Order.countDocuments({
        ...dateFilter,
        orderStatus: "cancelled",
      }),

      // Daily revenue trend based on actual payment date.
      Order.aggregate([
        ...paidPeriodPipeline,
        {
          $group: {
            _id: {
              $dateToString: {
                format: "%Y-%m-%d",
                date: "$effectivePaidAt",
                timezone: "Asia/Kathmandu",
              },
            },
            revenue: {
              $sum: "$totalAmount",
            },
            orders: {
              $sum: 1,
            },
          },
        },
        {
          $sort: {
            _id: 1,
          },
        },
      ]),

      // Top 5 products by paid revenue.
      Order.aggregate([
        ...paidPeriodPipeline,
        {
          $unwind: "$items",
        },
        {
          $group: {
            _id: "$items.productId",
            name: {
              $first: "$items.name",
            },
            image: {
              $first: "$items.image",
            },
            unitsSold: {
              $sum: "$items.quantity",
            },
            revenue: {
              $sum: {
                $ifNull: [
                  "$items.totalPrice",
                  {
                    $multiply: [
                      "$items.price",
                      "$items.quantity",
                    ],
                  },
                ],
              },
            },
          },
        },
        {
          $sort: {
            revenue: -1,
          },
        },
        {
          $limit: 5,
        },
      ]),

      // Sales grouped by product category.
      Order.aggregate([
        ...paidPeriodPipeline,
        {
          $unwind: "$items",
        },
        {
          $lookup: {
            from: Product.collection.name,
            localField: "items.productId",
            foreignField: "_id",
            as: "product",
          },
        },
        {
          $unwind: {
            path: "$product",
            preserveNullAndEmptyArrays: true,
          },
        },
        {
          $group: {
            _id: {
              $ifNull: [
                "$product.category",
                "Uncategorized",
              ],
            },
            revenue: {
              $sum: {
                $ifNull: [
                  "$items.totalPrice",
                  {
                    $multiply: [
                      "$items.price",
                      "$items.quantity",
                    ],
                  },
                ],
              },
            },
            unitsSold: {
              $sum: "$items.quantity",
            },
          },
        },
        {
          $sort: {
            revenue: -1,
          },
        },
      ]),

      // Payment method/status breakdown for orders created in period.
      Order.aggregate([
        {
          $match: dateFilter,
        },
        {
          $group: {
            _id: "$status",
            count: {
              $sum: 1,
            },
          },
        },
      ]),

      // Fulfillment status breakdown.
      Order.aggregate([
        {
          $match: dateFilter,
        },
        {
          $group: {
            _id: "$orderStatus",
            count: {
              $sum: 1,
            },
          },
        },
      ]),

      // New customers during selected period.
      User.countDocuments({
        createdAt: {
          $gte: periodStart,
          $lt: tomorrowStart,
        },
        role: "user",
      }),

      // Top 5 customers by paid revenue.
      Order.aggregate([
        ...paidPeriodPipeline,
        {
          $group: {
            _id: "$userId",
            totalSpent: {
              $sum: "$totalAmount",
            },
            orderCount: {
              $sum: 1,
            },
          },
        },
        {
          $sort: {
            totalSpent: -1,
          },
        },
        {
          $limit: 5,
        },
        {
          $lookup: {
            from: User.collection.name,
            localField: "_id",
            foreignField: "_id",
            as: "customer",
          },
        },
        {
          $unwind: {
            path: "$customer",
            preserveNullAndEmptyArrays: true,
          },
        },
        {
          $project: {
            _id: 1,
            name: "$customer.name",
            email: "$customer.email",
            totalSpent: 1,
            orderCount: 1,
          },
        },
      ]),
    ]);

    const paidRevenue = paidStats[0]?.paidRevenue || 0;
    const paidOrders = paidStats[0]?.paidOrders || 0;

    const todayCollection =
      todayCollectionResult[0]?.total || 0;

    const last7DaysCollection =
      last7DaysCollectionResult[0]?.total || 0;

    const todaySales =
      todaySalesResult[0]?.total || 0;

    const pendingCollection =
      pendingCollectionResult[0]?.total || 0;

    const averageOrderValue =
      paidOrders > 0
        ? paidRevenue / paidOrders
        : 0;

    return res.status(200).json({
      success: true,
      period,

      summary: {
        totalOrders,
        todayOrders,
        paidOrders,
        cancelledOrders,
        paidRevenue,
        averageOrderValue,
        newCustomers,

        todayCollection,
        last7DaysCollection,
        todaySales,
        pendingCollection,

        todayCollectedOrders:
          todayCollectionResult[0]?.orders || 0,

        last7DaysCollectedOrders:
          last7DaysCollectionResult[0]?.orders || 0,

        pendingPaymentOrders:
          pendingCollectionResult[0]?.orders || 0,
      },

      salesTrend,
      topProducts,
      categorySales,
      paymentBreakdown,
      fulfillmentBreakdown,
      topCustomers,
    });
  } catch (error) {
    console.error("Admin analytics error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch analytics",
      error: error.message,
    });
  }
};

// PATCH /api/orders/:id/mark-paid
// Admin manually confirms COD payment after delivery.
export const markCodOrderAsPaid = async (req, res) => {
  try {
    const { id } = req.params;

    const order = await Order.findById(id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    if (
      String(order.paymentMethod || "")
        .trim()
        .toLowerCase() !== "cod"
    ) {
      return res.status(400).json({
        success: false,
        message: "This action is only available for COD orders.",
      });
    }

    if (order.orderStatus !== "delivered") {
      return res.status(400).json({
        success: false,
        message: "COD payment can only be confirmed after delivery.",
      });
    }

    if (order.status === "completed") {
      return res.status(400).json({
        success: false,
        message: "This order is already marked as paid.",
      });
    }

    if (order.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "This order cannot be marked as paid.",
      });
    }

    order.status = "completed";
    order.paidAt = new Date();

    await order.save();

    return res.status(200).json({
      success: true,
      message: "COD payment successfully marked as paid.",
      order,
    });
  } catch (error) {
    console.error("Mark COD order as paid error:", error);

    return res.status(500).json({
      success: false,
      message: "Error marking COD order as paid.",
      error: error.message,
    });
  }
};
