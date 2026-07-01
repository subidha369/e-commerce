import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

export const contactService = {
  // Submit contact form (public)
  async submitContact(formData) {
    try {
      const response = await axios.post(`${API_URL}/contact`, formData);
      return response.data;
    } catch (error) {
      console.error('Submit contact error:', error.response?.data || error.message);
      throw error;
    }
  },

  // Get all contacts with pagination (admin only)
  async getAllContacts(params = {}) {
    try {
      const token = localStorage.getItem('token');
      const queryParams = new URLSearchParams();
      
      // Pagination
      if (params.page) queryParams.append('page', params.page);
      if (params.limit) queryParams.append('limit', params.limit);
      
      // Sorting
      if (params.sortBy) queryParams.append('sortBy', params.sortBy);
      if (params.sortOrder) queryParams.append('sortOrder', params.sortOrder);
      
      // Search
      if (params.search) queryParams.append('search', params.search);
      
      // Status filter
      if (params.status) queryParams.append('status', params.status);
      
      const response = await axios.get(
        `${API_URL}/admin/contacts?${queryParams.toString()}`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      return response.data;
    } catch (error) {
      console.error('Get contacts error:', error.response?.data || error.message);
      throw error;
    }
  },

  // Get single contact (admin only)
  async getContactById(id) {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/admin/contacts/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return response.data;
    } catch (error) {
      console.error('Get contact error:', error.response?.data || error.message);
      throw error;
    }
  },

  // Update contact status (admin only)
  async updateContactStatus(id, status) {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.patch(
        `${API_URL}/admin/contacts/${id}`,
        { status },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      return response.data;
    } catch (error) {
      console.error('Update contact status error:', error.response?.data || error.message);
      throw error;
    }
  },

  // Delete single contact (admin only)
  async deleteContact(id) {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.delete(`${API_URL}/admin/contacts/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return response.data;
    } catch (error) {
      console.error('Delete contact error:', error.response?.data || error.message);
      throw error;
    }
  },

  // Delete multiple contacts (admin only)
  async deleteMultipleContacts(ids) {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.delete(`${API_URL}/admin/contacts/bulk`, {
        headers: { Authorization: `Bearer ${token}` },
        data: { ids }
      });
      return response.data;
    } catch (error) {
      console.error('Delete multiple contacts error:', error.response?.data || error.message);
      throw error;
    }
  }
};