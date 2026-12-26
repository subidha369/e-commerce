import { Cart } from '../models/cart.model.js';
import { Product } from '../models/product.model.js';

export const addToCart = async (req, res) => {
    try {
        if (!req.body) {
            return res.status(400).json({
                success: false,
                message: 'Request body is missing. Please send data in JSON format.'
            });
        }

        const userId = req.user._id;
        const { productId, quantity = 1 } = req.body;

        // Validate required fields
        if (!productId) {
            return res.status(400).json({
                success: false,
                message: 'Product ID is required'
            });
        }

        if (isNaN(quantity) || quantity <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Quantity must be a positive number'
            });
        }

        // ✅ Look up the real product server-side instead of trusting the client
        const product = await Product.findById(productId);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        if (product.stock !== undefined && product.stock < quantity) {
            return res.status(400).json({
                success: false,
                message: 'Not enough stock available'
            });
        }

        const { price, name, image } = product;

        // Find user's cart or create new
        let cart = await Cart.findOne({ userId });

        if (!cart) {
            cart = new Cart({ userId, items: [] });
        }

        // Add item using the model method
        await cart.addItem(productId, quantity, price, name, image);

        return res.status(200).json({
            success: true,
            message: 'Item added to cart successfully',
            cart: {
                items: cart.items,
                totalAmount: cart.totalAmount,
                totalItems: cart.totalItems
            }
        });

    } catch (error) {
        console.error('Add to cart error:', error);
        return res.status(500).json({
            success: false,
            message: 'Error adding item to cart',
            error: error.message
        });
    }
};
export const getCart = async (req, res) => {
    try {
        const userId = req.user._id;
        const cart = await Cart.findOne({ userId });

        if (!cart || cart.items.length === 0) {
            return res.status(200).json({
                success: true,
                message: 'Cart is empty',
                cart: {
                    items: [],
                    totalAmount: 0,
                    totalItems: 0
                }
            });
        }

        return res.status(200).json({
            success: true,
            cart
        });

    } catch (error) {
        console.error('Get cart error:', error);
        return res.status(500).json({
            success: false,
            message: 'Error fetching cart',
            error: error.message
        });
    }
};

export const removeFromCart = async (req, res) => {
    try {
        const userId = req.user._id;
        const { productId } = req.params;

        if (!productId) {
            return res.status(400).json({
                success: false,
                message: 'Product ID is required'
            });
        }

        const cart = await Cart.findOne({ userId });

        if (!cart) {
            return res.status(404).json({
                success: false,
                message: 'Cart not found'
            });
        }

        await cart.removeItem(productId);

        return res.status(200).json({
            success: true,
            message: 'Item removed from cart',
            cart: {
                items: cart.items,
                totalAmount: cart.totalAmount,
                totalItems: cart.totalItems
            }
        });

    } catch (error) {
        console.error('Remove from cart error:', error);
        return res.status(500).json({
            success: false,
            message: 'Error removing item from cart',
            error: error.message
        });
    }
};

export const clearCart = async (req, res) => {
    try {
        const userId = req.user._id;
        const cart = await Cart.findOne({ userId });

        if (!cart) {
            return res.status(404).json({
                success: false,
                message: 'Cart not found'
            });
        }

        await cart.clearCart();

        return res.status(200).json({
            success: true,
            message: 'Cart cleared successfully'
        });

    } catch (error) {
        console.error('Clear cart error:', error);
        return res.status(500).json({
            success: false,
            message: 'Error clearing cart',
            error: error.message
        });
    }
};

export const updateCart = async (req, res) => {
    try {
        const userId = req.user._id;
        const { productId, quantity } = req.body;

        if (!productId || quantity === undefined) {
            return res.status(400).json({
                success: false,
                message: 'Product ID and quantity are required'
            });
        }

        const newQuantity = Number(quantity);

        if (!Number.isInteger(newQuantity) || newQuantity < 0) {
            return res.status(400).json({
                success: false,
                message: 'Quantity must be a non-negative whole number'
            });
        }

        const cart = await Cart.findOne({ userId });

        if (!cart) {
            return res.status(404).json({
                success: false,
                message: 'Cart not found'
            });
        }

        const item = cart.items.find(
            item => item.productId.toString() === productId
        );

        if (!item) {
            return res.status(404).json({
                success: false,
                message: 'Product not found in cart'
            });
        }

        // Remove item when quantity becomes zero
        if (newQuantity === 0) {
            await cart.removeItem(productId);
        } else {
            const product = await Product.findById(productId);

            if (!product) {
                return res.status(404).json({
                    success: false,
                    message: 'Product not found'
                });
            }

            if (product.stock !== undefined && product.stock < newQuantity) {
                return res.status(400).json({
                    success: false,
                    message: 'Not enough stock available'
                });
            }

            item.quantity = newQuantity;
            await cart.save();
        }

        return res.status(200).json({
            success: true,
            message: 'Cart updated successfully',
            cart: {
                items: cart.items,
                totalAmount: cart.totalAmount,
                totalItems: cart.totalItems
            }
        });

    } catch (error) {
        console.error('Update cart error:', error);

        return res.status(500).json({
            success: false,
            message: 'Error updating cart',
            error: error.message
        });
    }
};
