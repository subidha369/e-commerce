
import { Cart } from '../models/cart.model.js';
import { Order } from '../models/order.model.js';
import axios from 'axios';
import crypto from 'node:crypto';

const KHALTI_SECRET_KEY = process.env.KHALTI_SECRET_KEY;

const ESEWA_PRODUCT_CODE = process.env.ESEWA_PRODUCT_CODE;
const ESEWA_SECRET_KEY = process.env.ESEWA_SECRET_KEY;
const ESEWA_FORM_URL = process.env.ESEWA_FORM_URL;
const ESEWA_STATUS_URL = process.env.ESEWA_STATUS_URL;
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

// Generate Base64 HMAC-SHA256 signature
const generateEsewaSignature = (message) => {
    return crypto
        .createHmac('sha256', ESEWA_SECRET_KEY)
        .update(message)
        .digest('base64');
};

// Verify a signed eSewa response safely
const verifyEsewaSignature = (payload) => {
    if (!payload.signed_field_names || !payload.signature) {
        return false;
    }

    const signedFields = payload.signed_field_names.split(',');

    // These fields must be signed because we rely on them.
    const requiredFields = [
        'status',
        'total_amount',
        'transaction_uuid',
        'product_code'
    ];

    if (!requiredFields.every(field => signedFields.includes(field))) {
        return false;
    }

    const message = signedFields
        .map(field => `${field}=${payload[field]}`)
        .join(',');

    const expectedSignature = generateEsewaSignature(message);

    const expectedBuffer = Buffer.from(expectedSignature);
    const receivedBuffer = Buffer.from(payload.signature);

    return (
        expectedBuffer.length === receivedBuffer.length &&
        crypto.timingSafeEqual(expectedBuffer, receivedBuffer)
    );
};

// Convert an amount such as "1,000.0" into a number
const normalizeAmount = (value) => {
    return Number(String(value).replace(/,/g, ''));
};


// ======================================
// KHALTI PAYMENT
// ======================================

export const khaltiPayment = async (req, res) => {
    try {
        if (!KHALTI_SECRET_KEY) {
            console.error('KHALTI_SECRET_KEY is not set.');

            return res.status(500).json({
                success: false,
                message: 'Payment gateway is not configured.'
            });
        }

        const userId = req.user._id;

        let cartitems = await Cart.findOne({ userId });

        if (!cartitems) {
            cartitems = new Cart({
                userId,
                items: [],
                totalAmount: 0,
                totalItems: 0
            });

            await cartitems.save();

            return res.status(400).json({
                success: false,
                message: 'Cart is empty. Please add items to your cart first.',
                cart: cartitems
            });
        }

        if (!cartitems.items || cartitems.items.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Cart is empty. Please add items to your cart first.',
                cart: cartitems
            });
        }

        const amount = cartitems.totalAmount || 0;

        if (amount <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid cart amount. Please check your cart items.'
            });
        }

        const firstItem = cartitems.items[0];

        const productName =
            firstItem.name ||
            `Product ${firstItem.productId}` ||
            'Product';

        const amountInPaisa = Math.round(amount * 100);

        if (amountInPaisa < 100) {
            return res.status(400).json({
                success: false,
                message: 'Minimum amount should be at least 1 NPR'
            });
        }

        const purchaseOrderId = `ORDER_${Date.now()}`;

        const payload = {
            return_url: `${FRONTEND_URL}/paymentsuccess`,
            website_url: FRONTEND_URL,
            amount: amountInPaisa,
            purchase_order_id: purchaseOrderId,
            purchase_order_name: productName,
            customer_info: {
                name: req.user.name || 'Customer',
                email: req.user.email || 'customer@example.com',
                phone: '9800000001'
            }
        };

        const response = await axios.post(
            'https://dev.khalti.com/api/v2/epayment/initiate/',
            payload,
            {
                headers: {
                    Authorization: `Key ${KHALTI_SECRET_KEY}`,
                    'Content-Type': 'application/json'
                }
            }
        );

        const orderItems = cartitems.items.map(item => ({
            productId: item.productId,
            name: item.name,
            price: item.price,
            quantity: item.quantity,
            image: item.image,
            totalPrice: item.totalPrice
        }));

        await Order.create({
            userId,
            items: orderItems,
            totalAmount: amount,
            status: 'pending',
            paymentMethod: 'khalti',
            pidx: response.data.pidx,
            purchaseOrderId
        });

        return res.json({
            success: true,
            data: response.data
        });

    } catch (error) {
        console.error('Khalti payment error:', {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });

        return res.status(error.response?.status || 500).json({
            success: false,
            message: 'Payment initiation failed',
            error:
                error.response?.data?.detail ||
                error.response?.data?.message ||
                error.message,
            details: error.response?.data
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
                message: 'Payment gateway is not configured.'
            });
        }

        const { pidx } = req.body;

        if (!pidx) {
            return res.status(400).json({
                success: false,
                message: 'Invalid input - pidx required'
            });
        }

        const response = await axios.post(
            'https://dev.khalti.com/api/v2/epayment/lookup/',
            { pidx },
            {
                headers: {
                    Authorization: `Key ${KHALTI_SECRET_KEY}`,
                    'Content-Type': 'application/json'
                }
            }
        );

        const result = response.data;
        const order = await Order.findOne({ pidx });

        if (result.status === 'Completed') {
            if (order && order.status !== 'completed') {
                order.status = 'completed';
                order.transactionId = result.transaction_id;
                await order.save();

                const cart = await Cart.findOne({
                    userId: order.userId
                });

                if (cart) {
                    cart.items = [];
                    cart.totalAmount = 0;
                    cart.totalItems = 0;
                    await cart.save();
                }
            }

            return res.json({
                success: true,
                message: 'Payment verified successfully',
                data: result,
                order
            });
        }

        if (order && order.status === 'pending') {
            order.status = 'failed';
            await order.save();
        }

        return res.json({
            success: false,
            message: `Payment not completed. Status: ${result.status}`,
            data: result
        });

    } catch (error) {
        console.error('Khalti verification error:', {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });

        return res.status(error.response?.status || 500).json({
            success: false,
            message: 'Payment verification failed',
            error:
                error.response?.data?.detail ||
                error.response?.data?.message ||
                error.message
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
                message: 'eSewa payment gateway is not configured.'
            });
        }

        const userId = req.user._id;

        const cart = await Cart.findOne({ userId });

        if (!cart || !cart.items || cart.items.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Cart is empty. Please add items first.'
            });
        }

        const amount = Number(cart.totalAmount);

        if (!Number.isFinite(amount) || amount <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid cart amount.'
            });
        }

        // eSewa uses rupees, not paisa.
        // Use the same exact string for signing and sending.
        const amountString = amount.toFixed(2);
        const zeroAmount = '0';

        const transactionUuid = `GADGETHUB-${Date.now()}`;

        const totalAmount = amountString;

        const signedFieldNames =
            'total_amount,transaction_uuid,product_code';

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
            signature
        };

        const orderItems = cart.items.map(item => ({
            productId: item.productId,
            name: item.name,
            price: item.price,
            quantity: item.quantity,
            image: item.image,
            totalPrice: item.totalPrice
        }));

        // Save the pending order before redirecting to eSewa.
        await Order.create({
            userId,
            items: orderItems,
            totalAmount: amount,
            status: 'pending',
            paymentMethod: 'esewa',
            purchaseOrderId: transactionUuid
        });

        return res.json({
            success: true,
            formUrl: ESEWA_FORM_URL,
            formData
        });

    } catch (error) {
        console.error('eSewa payment initiation error:', error);

        return res.status(500).json({
            success: false,
            message: 'eSewa payment initiation failed.',
            error: error.message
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
                message: 'eSewa payment gateway is not configured.'
            });
        }

        const { data } = req.body;

        if (!data) {
            return res.status(400).json({
                success: false,
                message: 'eSewa payment response is missing.'
            });
        }

        let decodedData;

        try {
            // A plus sign in Base64 may arrive as a space in a URL.
            const base64Data = String(data).replace(/ /g, '+');

            decodedData = JSON.parse(
                Buffer.from(base64Data, 'base64').toString('utf8')
            );
        } catch {
            return res.status(400).json({
                success: false,
                message: 'Invalid eSewa payment response.'
            });
        }

        // Verify eSewa's signed response before trusting its fields.
        if (!verifyEsewaSignature(decodedData)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid eSewa payment signature.'
            });
        }

        if (
            decodedData.status !== 'COMPLETE' ||
            decodedData.product_code !== ESEWA_PRODUCT_CODE
        ) {
            return res.json({
                success: false,
                message: 'eSewa payment was not completed.'
            });
        }

        const transactionUuid = decodedData.transaction_uuid;

        // Find this user's pending eSewa order.
        const order = await Order.findOne({
            userId: req.user._id,
            purchaseOrderId: transactionUuid,
            paymentMethod: 'esewa'
        });

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Matching eSewa order was not found.'
            });
        }

        // Ensure the signed amount matches our own order.
        const returnedAmount = normalizeAmount(decodedData.total_amount);

        if (
            !Number.isFinite(returnedAmount) ||
            Math.abs(returnedAmount - order.totalAmount) > 0.01
        ) {
            return res.status(400).json({
                success: false,
                message: 'Payment amount does not match the order.'
            });
        }

        // Ask eSewa directly to confirm the transaction.
        const statusResponse = await axios.get(ESEWA_STATUS_URL, {
            params: {
                product_code: ESEWA_PRODUCT_CODE,
                total_amount: decodedData.total_amount,
                transaction_uuid: transactionUuid
            }
        });

        const result = statusResponse.data;

        if (
            result.status !== 'COMPLETE' ||
            result.product_code !== ESEWA_PRODUCT_CODE ||
            result.transaction_uuid !== transactionUuid ||
            Math.abs(
                normalizeAmount(result.total_amount) - order.totalAmount
            ) > 0.01
        ) {
            // Do not mark pending/ambiguous payments as failed.
            if (
                ['NOT_FOUND', 'CANCELED'].includes(result.status) &&
                order.status === 'pending'
            ) {
                order.status = 'failed';
                await order.save();
            }

            return res.json({
                success: false,
                message: `eSewa payment is not confirmed. Status: ${result.status}`,
                data: result
            });
        }

        // Update only once if payment has not already been confirmed.
        if (order.status !== 'completed') {
            order.status = 'completed';
            order.transactionId =
                result.ref_id || decodedData.transaction_code;

            await order.save();

            // Clear the cart only after eSewa confirms payment.
            const cart = await Cart.findOne({
                userId: order.userId
            });

            if (cart) {
                cart.items = [];
                cart.totalAmount = 0;
                cart.totalItems = 0;
                await cart.save();
            }
        }

        return res.json({
            success: true,
            message: 'eSewa payment verified successfully.',
            data: result,
            order
        });

    } catch (error) {
        console.error('eSewa payment verification error:', {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });

        return res.status(500).json({
            success: false,
            message: 'eSewa payment verification failed.',
            error:
                error.response?.data?.message ||
                error.message
        });
    }
};
