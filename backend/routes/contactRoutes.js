
import express from "express";

import {
  submitContact,
  getContacts,
  getContactById,
  updateContactStatus,
  deleteContact,
  deleteMultipleContacts,
  sendContactReply,
} from "../controllers/contactController.js";

import {
  protect,
  verifyAdmin,
} from "../middleware/auth.middleware.js";

const router = express.Router();

// Public contact form
router.post("/contact", submitContact);

// Admin routes
router.get("/admin/contacts", protect, verifyAdmin, getContacts);

// Keep bulk route before the :id route
router.delete(
  "/admin/contacts/bulk",
  protect,
  verifyAdmin,
  deleteMultipleContacts
);

// Send email reply to a contact
router.post(
  "/admin/contacts/:id/reply",
  protect,
  verifyAdmin,
  sendContactReply
);

// Open one message (automatically marks it as read)
router.get(
  "/admin/contacts/:id",
  protect,
  verifyAdmin,
  getContactById
);

// Manually change status
router.patch(
  "/admin/contacts/:id",
  protect,
  verifyAdmin,
  updateContactStatus
);

// Delete one message
router.delete(
  "/admin/contacts/:id",
  protect,
  verifyAdmin,
  deleteContact
);

export default router;
