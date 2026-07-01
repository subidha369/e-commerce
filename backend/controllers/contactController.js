import Contact from "../models/Contact.js";

// @desc    Submit a contact form (public)
// @route   POST /api/contact
export const submitContact = async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    // Validate required fields
    if (!name || !email || !subject || !message) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: "Please provide a valid email address" });
    }

    // Validate lengths
    if (name.trim().length < 2) {
      return res.status(400).json({ message: "Name must be at least 2 characters" });
    }
    if (subject.trim().length < 3) {
      return res.status(400).json({ message: "Subject must be at least 3 characters" });
    }
    if (message.trim().length < 10) {
      return res.status(400).json({ message: "Message must be at least 10 characters" });
    }
    if (message.trim().length > 1000) {
      return res.status(400).json({ message: "Message must be less than 1000 characters" });
    }

    const contact = await Contact.create({ 
      name: name.trim(), 
      email: email.trim().toLowerCase(), 
      subject: subject.trim(), 
      message: message.trim() 
    });

    res.status(201).json({
      success: true,
      message: "Your message has been sent successfully!",
      data: {
        id: contact._id,
        name: contact.name,
        email: contact.email,
        subject: contact.subject,
        createdAt: contact.createdAt
      }
    });
  } catch (error) {
    console.error("Submit contact error:", error);
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ message: messages.join(", ") });
    }
    res.status(500).json({ message: "Server error. Please try again later." });
  }
};

// @desc    Get all contact submissions with pagination (admin only)
// @route   GET /api/admin/contacts
export const getContacts = async (req, res) => {
  try {
    // Pagination parameters
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Sorting options
    const sortBy = req.query.sortBy || 'createdAt';
    const sortOrder = req.query.sortOrder === 'asc' ? 1 : -1;

    // Search functionality
    const searchQuery = req.query.search || '';
    let searchFilter = {};
    
    if (searchQuery) {
      searchFilter = {
        $or: [
          { name: { $regex: searchQuery, $options: 'i' } },
          { email: { $regex: searchQuery, $options: 'i' } },
          { subject: { $regex: searchQuery, $options: 'i' } },
          { message: { $regex: searchQuery, $options: 'i' } }
        ]
      };
    }

    // Status filter (if you add status field to Contact model)
    const statusFilter = req.query.status ? { status: req.query.status } : {};

    // Combine filters
    const filter = { ...searchFilter, ...statusFilter };

    // Get total count for pagination
    const totalContacts = await Contact.countDocuments(filter);
    const totalPages = Math.ceil(totalContacts / limit);

    // Get contacts with pagination
    const contacts = await Contact.find(filter)
      .sort({ [sortBy]: sortOrder })
      .skip(skip)
      .limit(limit)
      .select('-__v');

    res.status(200).json({
      success: true,
      pagination: {
        currentPage: page,
        totalPages,
        totalContacts,
        limit,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
        nextPage: page < totalPages ? page + 1 : null,
        prevPage: page > 1 ? page - 1 : null
      },
      contacts
    });
  } catch (error) {
    console.error("Get contacts error:", error);
    res.status(500).json({ message: "Server error. Please try again later." });
  }
};

// @desc    Get a single contact submission (admin only)
// @route   GET /api/admin/contacts/:id
export const getContactById = async (req, res) => {
  try {
    const contact = await Contact.findById(req.params.id).select('-__v');
    
    if (!contact) {
      return res.status(404).json({ message: "Contact not found" });
    }

    res.status(200).json({ success: true, contact });
  } catch (error) {
    console.error("Get contact error:", error);
    if (error.kind === 'ObjectId') {
      return res.status(400).json({ message: "Invalid contact ID" });
    }
    res.status(500).json({ message: "Server error. Please try again later." });
  }
};

// @desc    Update contact status (admin only)
// @route   PATCH /api/admin/contacts/:id
export const updateContactStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['unread', 'read', 'replied', 'archived'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ 
        message: `Invalid status. Must be one of: ${validStatuses.join(', ')}` 
      });
    }

    const contact = await Contact.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    ).select('-__v');

    if (!contact) {
      return res.status(404).json({ message: "Contact not found" });
    }

    res.status(200).json({ 
      success: true, 
      message: "Contact status updated successfully",
      contact 
    });
  } catch (error) {
    console.error("Update contact status error:", error);
    if (error.kind === 'ObjectId') {
      return res.status(400).json({ message: "Invalid contact ID" });
    }
    res.status(500).json({ message: "Server error. Please try again later." });
  }
};

// @desc    Delete a contact submission (admin only)
// @route   DELETE /api/admin/contacts/:id
export const deleteContact = async (req, res) => {
  try {
    const contact = await Contact.findById(req.params.id);
    
    if (!contact) {
      return res.status(404).json({ message: "Contact not found" });
    }

    await Contact.findByIdAndDelete(req.params.id);
    
    res.status(200).json({ 
      success: true,
      message: "Contact deleted successfully" 
    });
  } catch (error) {
    console.error("Delete contact error:", error);
    if (error.kind === 'ObjectId') {
      return res.status(400).json({ message: "Invalid contact ID" });
    }
    res.status(500).json({ message: "Server error. Please try again later." });
  }
};

// @desc    Delete multiple contacts (admin only)
// @route   DELETE /api/admin/contacts/bulk
export const deleteMultipleContacts = async (req, res) => {
  try {
    const { ids } = req.body;

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ message: "Please provide an array of contact IDs" });
    }

    const result = await Contact.deleteMany({ _id: { $in: ids } });

    res.status(200).json({
      success: true,
      message: `${result.deletedCount} contact(s) deleted successfully`,
      deletedCount: result.deletedCount
    });
  } catch (error) {
    console.error("Delete multiple contacts error:", error);
    res.status(500).json({ message: "Server error. Please try again later." });
  }
};