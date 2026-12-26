
import { useState, useEffect } from "react";
import axios from "axios";
import toast from "react-hot-toast";

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [name, setName] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      setLoading(true);

      const res = await axios.get("/categories", {
        withCredentials: true,
      });

      if (res.data.success && Array.isArray(res.data.categories)) {
        setCategories(res.data.categories);
      } else {
        setCategories([]);
        toast.error("Invalid categories response");
      }
    } catch (err) {
      console.error("Fetch categories error:", err);
      toast.error(
        err.response?.data?.message || "Failed to load categories"
      );
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setName("");
    setIsActive(true);
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const cleanName = name.trim();

    if (!cleanName) {
      toast.error("Category name is required");
      return;
    }

    try {
      setSaving(true);

      if (editingId) {
        const res = await axios.put(
          `/categories/${editingId}`,
          {
            name: cleanName,
            isActive,
          },
          { withCredentials: true }
        );

        toast.success(
          res.data.message || "Category updated successfully"
        );
      } else {
        const res = await axios.post(
          "/categories",
          { name: cleanName },
          { withCredentials: true }
        );

        toast.success(
          res.data.message || "Category added successfully"
        );
      }

      resetForm();
      await fetchCategories();
    } catch (err) {
      console.error("Save category error:", err);
      toast.error(
        err.response?.data?.message || "Failed to save category"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (category) => {
    setEditingId(category._id);
    setName(category.name || "");
    setIsActive(category.isActive !== false);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleDelete = async (category) => {
    const productCount = category.productCount || 0;

    if (productCount > 0) {
      toast.error(
        `Cannot delete this category. ${productCount} product(s) are assigned to it.`
      );
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete "${category.name}"?`
    );

    if (!confirmed) return;

    try {
      setDeletingId(category._id);

      const res = await axios.delete(
        `/categories/${category._id}`,
        { withCredentials: true }
      );

      toast.success(
        res.data.message || "Category deleted successfully"
      );

      if (editingId === category._id) {
        resetForm();
      }

      await fetchCategories();
    } catch (err) {
      console.error("Delete category error:", err);
      toast.error(
        err.response?.data?.message || "Failed to delete category"
      );
    } finally {
      setDeletingId(null);
    }
  };

  const getCategoryEmoji = (name) => {
    const emojiMap = {
      laptop: "💻",
      laptops: "💻",
      computers: "🖥️",
      smartphones: "📱",
      phones: "📱",
      mobile: "📱",
      audio: "🎧",
      headphones: "🎧",
      earphones: "🎧",
      speakers: "🔊",
      gaming: "🎮",
      cameras: "📷",
      accessories: "🔌",
      watches: "⌚",
      wearables: "⌚",
    };

    return emojiMap[name?.toLowerCase()] || "📦";
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-gray-200 border-t-red-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900">
          Categories
        </h2>
        <p className="text-sm text-gray-500 mt-1">
          {categories.length} categories · Manage your product categories
        </p>
      </div>

      {/* Add / Edit Category */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <div className="flex justify-between items-center mb-5">
          <h3 className="text-lg font-bold text-gray-900">
            {editingId ? "Edit Category" : "Add New Category"}
          </h3>

          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-sm text-gray-500 hover:text-red-600"
            >
              Cancel
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Category Name *
            </label>

            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Laptops"
              maxLength={100}
              required
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none text-sm"
            />
          </div>

          {editingId && (
            <label className="flex items-center gap-2 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="w-4 h-4 accent-red-600"
              />
              Category is active
            </label>
          )}

          <button
            type="submit"
            disabled={saving}
            className="px-6 py-3 bg-red-600 hover:bg-red-700 disabled:bg-red-300 text-white rounded-xl font-medium transition text-sm"
          >
            {saving
              ? "Saving..."
              : editingId
                ? "Update Category"
                : "+ Add Category"}
          </button>
        </form>

        <p className="text-xs text-gray-400 mt-3">
          Categories added here will appear in the Add Product dropdown.
        </p>
      </div>

      {/* Category List */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {categories.length > 0 ? (
          categories.map((cat) => (
            <div
              key={cat._id}
              className="bg-white rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-all overflow-hidden"
            >
              <div className="h-2 bg-gradient-to-r from-red-600 to-red-800"></div>

              <div className="p-5">
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-2xl">
                      {getCategoryEmoji(cat.name)}
                    </span>

                    <h3 className="font-bold text-gray-900 text-lg break-words">
                      {cat.name}
                    </h3>
                  </div>

                  <span
                    className={`text-xs font-medium px-2 py-1 rounded-full shrink-0 ${
                      cat.isActive !== false
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    {cat.isActive !== false ? "Active" : "Inactive"}
                  </span>
                </div>

                <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100">
                  <span className="text-sm text-gray-500">
                    📦 {cat.productCount || 0} products
                  </span>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleEdit(cat)}
                      className="text-sm font-medium text-blue-600 hover:text-blue-800"
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(cat)}
                      disabled={
                        deletingId === cat._id ||
                        (cat.productCount || 0) > 0
                      }
                      title={
                        cat.productCount > 0
                          ? "Cannot delete a category with assigned products"
                          : "Delete category"
                      }
                      className="text-sm font-medium text-red-600 hover:text-red-800 disabled:text-gray-300 disabled:cursor-not-allowed"
                    >
                      {deletingId === cat._id ? "Deleting..." : "Delete"}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full text-center py-12 bg-white rounded-2xl border border-gray-100">
            <span className="text-5xl block mb-4">📂</span>
            <p className="text-gray-500 font-medium text-lg">
              No categories yet
            </p>
            <p className="text-gray-400 text-sm mt-1">
              Add your first category using the form above.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
