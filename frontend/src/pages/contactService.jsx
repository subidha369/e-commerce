
import axios from "axios";

// Backend base URL
// Removes trailing slashes and any existing /api suffix
const BACKEND_URL = (
  import.meta.env.VITE_BACKEND_URL || "http://localhost:8000"
)
  .replace(/\/+$/, "")
  .replace(/(?:\/api)+$/i, "");

// Add /api only once
const API_URL = `${BACKEND_URL}/api`;

export const contactService = {
  // Submit a contact message (Public)
  async submitContact(formData) {
    const response = await axios.post(
      `${API_URL}/contact`,
      formData,
      {
        withCredentials: true,
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    return response.data;
  },

  // Get all contact messages (Admin)
  async getAllContacts(params = {}) {
    const response = await axios.get(
      `${API_URL}/admin/contacts`,
      {
        params,
        withCredentials: true,
      }
    );

    return response.data;
  },

  // Get one contact message (Admin)
  async getContactById(id) {
    const response = await axios.get(
      `${API_URL}/admin/contacts/${id}`,
      {
        withCredentials: true,
      }
    );

    return response.data;
  },

  // Update contact message status (Admin)
  async updateContactStatus(id, status) {
    const response = await axios.patch(
      `${API_URL}/admin/contacts/${id}`,
      { status },
      {
        withCredentials: true,
      }
    );

    return response.data;
  },

  // Delete one contact message (Admin)
  async deleteContact(id) {
    const response = await axios.delete(
      `${API_URL}/admin/contacts/${id}`,
      {
        withCredentials: true,
      }
    );

    return response.data;
  },

  // Delete multiple contact messages (Admin)
  async deleteMultipleContacts(ids) {
    const response = await axios.delete(
      `${API_URL}/admin/contacts/bulk`,
      {
        data: { ids },
        withCredentials: true,
      }
    );

    return response.data;
  },
};
