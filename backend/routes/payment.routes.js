
import express from "express";
import { protect } from "../middleware/auth.middleware.js";

import {
  khaltiPayment,
  verifyKhaltiPayment,
  esewaPayment,
  verifyEsewaPayment,
  createCodOrder,
} from "../controllers/payment.controller.js";

const router = express.Router();

router.use(protect);

// Khalti
router.post("/getpayment", khaltiPayment);
router.post("/verifypayment", verifyKhaltiPayment);

// eSewa
router.post("/esewa/initiate", esewaPayment);
router.post("/esewa/verify", verifyEsewaPayment);

// Cash on Delivery
router.post("/cod", createCodOrder);

export default router;
