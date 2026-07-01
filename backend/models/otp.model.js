// models/otp.model.js
import mongoose from "mongoose";

const otpSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
  },
  otp: {
    type: String,
    required: true,
  },
  name: {
    type: String,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
    expires: 120, // Auto-delete after 120 seconds (2 minutes)
  },
});

export const OTP = mongoose.model("OTP", otpSchema);