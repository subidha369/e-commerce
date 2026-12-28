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

import {
  verifyAdmin,
  protect,
} from "../middleware/auth.middleware.js";

import { uploadProductImage } from "../middleware/upload.middleware.js";

const router = express.Router();

// Public specific routes
router.get("/new-arrivals", getNewArrivals);
router.get("/categories", getCategories);
router.get("/category/:category", getProductsByCategory);

// Admin routes
router.get("/admin/stats", protect, verifyAdmin, getDashboardStats);

router.post(
  "/",
  protect,
  verifyAdmin,
  uploadProductImage,
  createProduct
);

router.put(
  "/:id",
  protect,
  verifyAdmin,
  uploadProductImage,
  updateProduct
);

router.delete("/:id", protect, verifyAdmin, deleteProduct);

router.post("/categories", protect, verifyAdmin, addCategory);
router.delete("/categories/:name", protect, verifyAdmin, deleteCategory);

// Public general routes
router.get("/", getProducts);
router.get("/:id", getProductById);

export default router;