
import express from 'express';
import { protect } from '../middleware/auth.middleware.js';
import {
    addToCart,
    getCart,
    removeFromCart,
    clearCart,
    updateCart
} from '../controllers/cart.controller.js';

const router = express.Router();

// Apply authentication to all routes
router.use(protect);

// Cart routes
router.post('/add', addToCart);
router.get('/', getCart);
router.put('/update', updateCart);
router.delete('/remove/:productId', removeFromCart);
router.delete('/clear', clearCart);

export default router;
