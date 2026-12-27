
import express from 'express';
import { protect, verifyAdmin } from '../middleware/auth.middleware.js';

import {
  getMyOrders,
  getOrderById,
  adminGetAllOrders,
  updateOrderStatus,
  getAdminAnalytics,
  markCodOrderAsPaid,
} from "../controllers/order.controller.js";

const router = express.Router();

router.use(protect);

// Specific routes before dynamic :id routes
router.get('/my-orders', getMyOrders);
router.get('/', verifyAdmin, adminGetAllOrders);
router.patch('/:id/status', verifyAdmin, updateOrderStatus);

// Manually confirm collected COD payment
router.patch('/:id/mark-paid', verifyAdmin, markCodOrderAsPaid);

router.get('/admin/analytics', verifyAdmin, getAdminAnalytics);
router.get('/:id', getOrderById);

export default router;
