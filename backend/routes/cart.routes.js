import express from 'express';
import { protect } from '../middleware/auth.middleware.js';
import { addToCart, getCart, removeFromCart, clearCart } from '../controllers/cart.controller.js';

const router = express.Router();

// Apply protect middleware to all routes
router.use(protect);

// Routes
router.post('/add', addToCart);
router.get('/', getCart);
router.delete('/remove/:productId', removeFromCart);
router.delete('/clear', clearCart);

// Add a test route
router.post('/test', (req, res) => {
    console.log('Test route body:', req.body);
    res.json({
        success: true,
        message: 'Test route working',
        receivedBody: req.body,
        user: req.user
    });
});

export default router;