import { Cart } from '../models/cart.model.js';
import axios from 'axios';

const KHALTI_SECRET_KEY = process.env.KHALTI_SECRET_KEY || "live_secret_key_68791341fdd94846a146f0457ff7b455";

export const khaltiPayment = async (req, res) => {
    try {
        const userId = req.user._id;

        // Find the user's cart
        let cartitems = await Cart.findOne({ userId });

        // If no cart exists, create an empty cart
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

        // Check if cart has items
        if (!cartitems.items || cartitems.items.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Cart is empty. Please add items to your cart first.',
                cart: cartitems
            });
        }

        // Calculate total amount (ensure it's calculated)
        const amount = cartitems.totalAmount || 0;
        
        // Validate amount
        if (amount <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid cart amount. Please check your cart items.'
            });
        }

        // Get product name from first item
        const firstItem = cartitems.items[0];
        const productName = firstItem.name || 
                           `Product ${firstItem.productId}` || 
                           'Product';

        // Khalti requires amount in paisa (multiply by 100)
        const amountInPaisa = Math.round(amount * 100);

        // Validate minimum amount (Khalti usually requires at least 1 NPR)
        if (amountInPaisa < 100) {
            return res.status(400).json({
                success: false,
                message: 'Minimum amount should be at least 1 NPR'
            });
        }

        const payload = {
            return_url: `http://localhost:5173/paymentsuccess`,
            website_url: "http://localhost:5173",
            amount: amountInPaisa,
            purchase_order_id: `ORDER_${Date.now()}`,
            purchase_order_name: productName,
            customer_info: {
                name: req.user.name || 'Customer',
                email: req.user.email || 'customer@example.com',
                phone: "9800000001"
            }
        };

        console.log('Khalti Payment Payload:', payload);

        const response = await axios.post(
            "https://dev.khalti.com/api/v2/epayment/initiate/",
            payload,
            {
                headers: {
                    "Authorization": `Key ${KHALTI_SECRET_KEY}`,
                    "Content-Type": "application/json"
                }
            }
        );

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
            error: error.response?.data?.detail || error.response?.data?.message || error.message,
            details: error.response?.data
        });
    }
};

export const verifyKhaltiPayment = async (req, res) => {
    try {
        const { pidx } = req.body;

        if (!pidx) {
            return res.status(400).json({ 
                success: false, 
                message: "Invalid input - pidx required" 
            });
        }

        const response = await axios.post(
            "https://dev.khalti.com/api/v2/epayment/lookup/",
            { pidx },
            {
                headers: {
                    "Authorization": `Key ${KHALTI_SECRET_KEY}`,
                    "Content-Type": "application/json"
                }
            }
        );

        const result = response.data;

        if (result.status === "Completed") {
            return res.json({
                success: true,
                message: "Payment verified successfully",
                data: result
            });
        } else {
            return res.json({
                success: false,
                message: `Payment not completed. Status: ${result.status}`,
                data: result
            });
        }

    } catch (error) {
        console.error('Payment verification error:', {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });

        return res.status(error.response?.status || 500).json({
            success: false,
            message: 'Payment verification failed',
            error: error.response?.data?.detail || error.response?.data?.message || error.message
        });
    }
};