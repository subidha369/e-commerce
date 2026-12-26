
import Contact from "../models/Contact.js";
import { sendContactReplyEmail } from "../utils/sendEmail.js";

// @desc Submit a contact form (public)
// @route POST /api/contact
export const submitContact = async (req, res) => {
  try {
    const { name, email, message } = req.body;

    if (!name?.trim() || !email?.trim() || !message?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Name, email and message are required.",
      });
    }

    if (name.trim().length < 2 || name.trim().length > 50) {
      return res.status(400).json({
        success: false,
        message: "Name must be between 2 and 50 characters.",
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address.",
      });
    }

    if (message.trim().length < 10 || message.trim().length > 1000) {
      return res.status(400).json({
        success: false,
        message: "Message must be between 10 and 1000 characters.",
      });
    }

    const contact = await Contact.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      message: message.trim(),
      status: "unread",
    });

    return res.status(201).json({
      success: true,
      message: "Your message has been sent successfully.",
      contact: {
        _id: contact._id,
        name: contact.name,
        email: contact.email,
        status: contact.status,
        createdAt: contact.createdAt,
      },
    });
  } catch (error) {
    console.error("Submit contact error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to send your message. Please try again.",
    });
  }
};

// @desc Get contact submissions (admin only)
// @route GET /api/admin/contacts
export const getContacts = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);

    const limit = Math.min(
      50,
      Math.max(1, parseInt(req.query.limit, 10) || 20)
    );

    const skip = (page - 1) * limit;

    const search = (req.query.search || "").trim();
    const status = req.query.status || "all";

    const filter = {};

    if (["unread", "read", "replied", "archived"].includes(status)) {
      filter.status = status;
    } else if (status !== "all") {
      return res.status(400).json({
        success: false,
        message: "Invalid contact status filter.",
      });
    }

    if (search) {
      const escapedSearch = search.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      filter.$or = [
        { name: { $regex: escapedSearch, $options: "i" } },
        { email: { $regex: escapedSearch, $options: "i" } },
        { subject: { $regex: escapedSearch, $options: "i" } },
      ];
    }

    const [contacts, totalContacts, unreadCount] = await Promise.all([
      Contact.find(filter)
        .select("-__v -message")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      Contact.countDocuments(filter),

      Contact.countDocuments({ status: "unread" }),
    ]);

    const totalPages = Math.ceil(totalContacts / limit);

    return res.status(200).json({
      success: true,
      contacts,
      unreadCount,
      pagination: {
        currentPage: page,
        totalPages,
        totalContacts,
        limit,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
        nextPage: page < totalPages ? page + 1 : null,
        prevPage: page > 1 ? page - 1 : null,
      },
    });
  } catch (error) {
    console.error("Get contacts error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to load contact messages.",
    });
  }
};

// @desc Get one contact and mark it as read (admin only)
// @route GET /api/admin/contacts/:id

export const getContactById = async (req, res) => {
  try {
    const contact = await Contact.findById(req.params.id);

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: "Contact not found.",
      });
    }

    // Only change unread messages to read.
    // Preserve replied and archived statuses.
    if (contact.status === "unread") {
      contact.status = "read";
      await contact.save();
    }

    return res.status(200).json({
      success: true,
      contact,
    });
  } catch (error) {
    console.error("Get contact error:", error);

    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid contact ID.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to load contact message.",
    });
  }
};


// @desc Send a reply to a customer
// @route POST /api/admin/contacts/:id/reply
export const sendContactReply = async (req, res) => {
  try {
    const { reply } = req.body;

    if (typeof reply !== "string" || !reply.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please write a reply before sending.",
      });
    }

    const cleanReply = reply.trim();

    if (cleanReply.length > 5000) {
      return res.status(400).json({
        success: false,
        message: "Reply cannot exceed 5000 characters.",
      });
    }

    const contact = await Contact.findById(req.params.id);

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: "Contact not found.",
      });
    }

    // Send email first. Do not mark as replied if sending fails.
    await sendContactReplyEmail(
      contact.email,
      contact.name,
      contact.subject,
      cleanReply
    );

    // Save the reply after successful email sending.
    contact.replyHistory.push({
      message: cleanReply,
      sentAt: new Date(),
    });

    contact.status = "replied";

    await contact.save();

    return res.status(200).json({
      success: true,
      message: "Reply sent successfully.",
      contact,
    });
  } catch (error) {
    console.error("Send contact reply error:", error);

    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid contact ID.",
      });
    }

    return res.status(500).json({
      success: false,
      message:
        error.message === "Failed to send reply email."
          ? "Email could not be sent. Please check your email configuration and try again."
          : "Failed to send reply. The email may have been sent, so check your inbox and reply history before retrying.",
    });
  }
};

// @desc Update contact status (admin only)
// @route PATCH /api/admin/contacts/:id
export const updateContactStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const validStatuses = ["unread", "read", "replied", "archived"];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid contact status.",
      });
    }

    const contact = await Contact.findByIdAndUpdate(
      req.params.id,
      { $set: { status } },
      { new: true, runValidators: true }
    ).select("-__v");

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: "Contact not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Contact status updated successfully.",
      contact,
    });
  } catch (error) {
    console.error("Update contact status error:", error);

    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid contact ID.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to update contact status.",
    });
  }
};

// @desc Delete one contact (admin only)
// @route DELETE /api/admin/contacts/:id
export const deleteContact = async (req, res) => {
  try {
    const contact = await Contact.findByIdAndDelete(req.params.id);

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: "Contact not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Contact deleted successfully.",
    });
  } catch (error) {
    console.error("Delete contact error:", error);

    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid contact ID.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to delete contact.",
    });
  }
};

// @desc Delete multiple contacts (admin only)
// @route DELETE /api/admin/contacts/bulk
export const deleteMultipleContacts = async (req, res) => {
  try {
    const { ids } = req.body;

    if (
      !Array.isArray(ids) ||
      ids.length === 0 ||
      !ids.every((id) => /^[a-f\d]{24}$/i.test(id))
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid array of contact IDs.",
      });
    }

    const result = await Contact.deleteMany({
      _id: { $in: ids },
    });

    return res.status(200).json({
      success: true,
      message: `${result.deletedCount} contact(s) deleted successfully.`,
      deletedCount: result.deletedCount,
    });
  } catch (error) {
    console.error("Delete multiple contacts error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete messages.",
    });
  }
};
