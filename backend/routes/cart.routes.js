
import express from "express";
import { protect } from "../middleware/auth.middleware.js";

import {
  addToCart,
  getCart,
  removeFromCart,
  clearCart,
  updateCart,
} from "../controllers/cart.controller.js";

const router = express.Router();

// All cart routes require customer authentication
router.use(protect);

// Get logged-in user's cart
router.get("/", getCart);

// Add product to cart
router.post("/add", addToCart);

// Update product quantity
router.put("/update", updateCart);

// Remove a product from cart
router.delete("/remove/:productId", removeFromCart);

// Clear entire cart
router.delete("/clear", clearCart);

export default router;
