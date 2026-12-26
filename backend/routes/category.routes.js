
import express from "express";
import {
  getCategories,
  getCategoryById,
  addCategory,
  updateCategory,
  deleteCategory,
} from "../controllers/category.controller.js";

import { protect, verifyAdmin } from "../middleware/auth.middleware.js";

const router = express.Router();

// Public: fetch categories for product forms and storefront
router.get("/", getCategories);
router.get("/:id", getCategoryById);

// Admin only: category management
router.post("/", protect, verifyAdmin, addCategory);
router.put("/:id", protect, verifyAdmin, updateCategory);
router.delete("/:id", protect, verifyAdmin, deleteCategory);

export default router;
