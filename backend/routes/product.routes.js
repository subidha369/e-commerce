import express from "express";
import {
  createProduct,
  getProducts,
  getProductById,
  getNewArrivals,
  getProductsByCategory,
  updateProduct,
  deleteProduct,
  getCategories,
  addCategory,
  deleteCategory,
  getDashboardStats,
} from "../controllers/product.controller.js";

import { verifyAdmin } from "../middleware/auth.middleware.js";
import { protect } from "../middleware/auth.middleware.js";

const router = express.Router();

// ========== IMPORTANT: SPECIFIC ROUTES MUST COME BEFORE PARAMETERIZED ROUTES ==========

// ✅ PUBLIC ROUTES (specific paths first)
router.get("/new-arrivals", getNewArrivals);        // /products/new-arrivals
router.get("/categories", getCategories);           // /products/categories
router.get("/category/:category", getProductsByCategory); // /products/category/mobile
// ✅ ADMIN ONLY ROUTES
router.get("/admin/stats", protect, verifyAdmin, getDashboardStats);
router.post("/", protect, verifyAdmin, createProduct);
router.put("/:id", protect, verifyAdmin, updateProduct);
router.delete("/:id", protect, verifyAdmin, deleteProduct);
router.post("/categories", protect, verifyAdmin, addCategory);
router.delete("/categories/:name", protect, verifyAdmin, deleteCategory);


// ✅ PUBLIC - Generic routes (parameterized - must come LAST)
router.get("/", getProducts);                       // /products?page=1&limit=12
router.get("/:id", getProductById);                 // /products/123456789 - THIS MUST BE LAST



export default router;