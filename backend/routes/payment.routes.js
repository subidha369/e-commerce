
import express from "express";
import { protect } from "../middleware/auth.middleware.js";

import {
    khaltiPayment,
    verifyKhaltiPayment,
    esewaPayment,
    verifyEsewaPayment
} from "../controllers/payment.controller.js";

const router = express.Router();

router.use(protect);

// Khalti
router.get('/getpayment', khaltiPayment);
router.post('/verifypayment', verifyKhaltiPayment);

// eSewa
router.get('/esewa/initiate', esewaPayment);
router.post('/esewa/verify', verifyEsewaPayment);

export default router;
