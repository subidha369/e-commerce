import express from 'express';
import { 
    sendOTP,
    verifyOTP,
    register,
    login,
    logout,
    getMe,
    getAllUsers,
    updateProfile,
    changePassword,
    forgotPassword,
    verifyResetOTP,
    resetPassword,
    updateUserRole,getUserDetails,
} from '../controllers/auth.controller.js';
import { protect, verifyAdmin } from '../middleware/auth.middleware.js';

const router = express.Router();

// ===== PUBLIC ROUTES =====
// OTP Routes
router.post('/send-otp', sendOTP);
router.post('/verify-otp', verifyOTP);

// Authentication Routes
router.post('/register', register);
router.post('/login', login);
router.post('/logout', logout);

// Password Reset Routes
router.post('/forgot-password', forgotPassword);
router.post('/verify-reset-otp', verifyResetOTP);
router.post('/reset-password', resetPassword);

// ===== PROTECTED ROUTES (Require Authentication) =====
router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfile);
router.put('/change-password', protect, changePassword);

// ===== ADMIN ROUTES (Require Admin Role) =====
router.get('/users', protect, verifyAdmin, getAllUsers);
router.get(
  "/users/:userId/details",
  protect,
  verifyAdmin,
  getUserDetails
);
router.put('/users/:userId/role', protect, verifyAdmin, updateUserRole);
export default router;