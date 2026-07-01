import express from "express";
import { protect } from "../middleware/auth.middleware.js";
import { khaltiPayment, verifyKhaltiPayment } from "../controllers/payment.controller.js";
const router = express.Router();

router.use(protect);
router.get('/getpayment', protect, khaltiPayment);
router.post('/verifypayment', protect, verifyKhaltiPayment);
export default router; 