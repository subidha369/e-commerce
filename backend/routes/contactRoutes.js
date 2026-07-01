import express from "express";
import {
  submitContact,
  getContacts,
  deleteContact,
} from "../controllers/contactController.js";
import { protect, verifyAdmin } from "../middleware/auth.middleware.js"; // or auth.middlewere.js – check your actual filename!

const router = express.Router();

// Public route
router.post("/contact", submitContact);

// Admin routes
router.get("/admin/contacts", protect, verifyAdmin, getContacts);
router.delete("/admin/contacts/:id", protect, verifyAdmin, deleteContact);

export default router;