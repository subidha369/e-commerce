
import { useState, useEffect } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import {
  Plus,
  Pencil,
  Trash2,
  FolderOpen,
  Package,
  X,
  RefreshCw,
  Tag,
} from "lucide-react";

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

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin h-8 w-8 border-[3px] border-gray-200 border-t-[#BE1E2D] rounded-full" />
      </div>
    );
  }

  const activeCount = categories.filter(
    (cat) => cat.isActive !== false
  ).length;

  const totalAssignedProducts = categories.reduce(
    (total, cat) => total + (cat.productCount || 0),
    0
  );

  const inputClass =
    "w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-900 placeholder:text-gray-400 outline-none transition focus:bg-white focus:border-[#BE1E2D] focus:ring-2 focus:ring-[#BE1E2D]/10";

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-sm text-gray-400 mb-2">
            <span>Admin</span>
            <span>/</span>
            <span className="text-gray-600">Categories</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-gray-900">
            Categories
          </h1>

          <p className="text-sm text-gray-500 mt-1">
            Organize and manage your store product categories.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchCategories}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-white border border-gray-200 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50 transition disabled:opacity-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center text-gray-600">
            <FolderOpen size={20} />
          </div>
          <div>
            <p className="text-xs text-gray-500">Total Categories</p>
            <p className="text-xl font-bold text-gray-900">
              {categories.length}
            </p>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-700">
            <Tag size={20} />
          </div>
          <div>
            <p className="text-xs text-gray-500">Active Categories</p>
            <p className="text-xl font-bold text-gray-900">
              {activeCount}
            </p>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center text-blue-700">
            <Package size={20} />
          </div>
          <div>
            <p className="text-xs text-gray-500">Assigned Products</p>
            <p className="text-xl font-bold text-gray-900">
              {totalAssignedProducts}
            </p>
          </div>
        </div>
      </div>

      {/* Add / Edit Form */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#BE1E2D]/10 text-[#BE1E2D] flex items-center justify-center">
              {editingId ? <Pencil size={19} /> : <Plus size={20} />}
            </div>

            <div>
              <h2 className="text-base font-semibold text-gray-900">
                {editingId ? "Edit Category" : "Add New Category"}
              </h2>
              <p className="text-xs text-gray-500 mt-0.5">
                {editingId
                  ? "Update the category information."
                  : "Create a category for your products."}
              </p>
            </div>
          </div>

          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition"
            >
              <X size={14} />
              Cancel
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-5">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Category Name <span className="text-[#BE1E2D]">*</span>
            </label>

            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Laptops"
              maxLength={100}
              required
              className={inputClass}
            />
          </div>

          {editingId && (
            <label className="flex items-center gap-3 p-3 bg-gray-50 border border-gray-200 rounded-lg cursor-pointer w-fit">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="w-4 h-4 accent-[#BE1E2D]"
              />

              <span className="text-sm font-medium text-gray-700">
                Category is active
              </span>
            </label>
          )}

          <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3 pt-2">
            <p className="text-xs text-gray-400">
              Categories added here appear in the Add Product dropdown.
            </p>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-semibold rounded-lg transition"
            >
              {editingId ? <Pencil size={16} /> : <Plus size={17} />}
              {saving
                ? "Saving..."
                : editingId
                  ? "Update Category"
                  : "Add Category"}
            </button>
          </div>
        </form>
      </div>

      {/* Category List */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <h2 className="text-base font-semibold text-gray-900">
            All Categories
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            Manage your existing product categories.
          </p>
        </div>

        {categories.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 p-5">
            {categories.map((cat) => (
              <div
                key={cat._id}
                className="border border-gray-200 rounded-xl p-4 hover:border-gray-300 hover:shadow-sm transition"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 shrink-0 rounded-lg bg-gray-100 flex items-center justify-center text-gray-600">
                      <FolderOpen size={19} />
                    </div>

                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-gray-900 break-words">
                        {cat.name}
                      </h3>
                      <p className="text-xs text-gray-500 mt-1">
                        {cat.productCount || 0} products
                      </p>
                    </div>
                  </div>

                  <span
                    className={`shrink-0 px-2 py-1 rounded-md text-[11px] font-semibold ${
                      cat.isActive !== false
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    {cat.isActive !== false ? "Active" : "Inactive"}
                  </span>
                </div>

                <div className="flex items-center gap-2 mt-5 pt-3 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() => handleEdit(cat)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition"
                  >
                    <Pencil size={13} />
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
                      (cat.productCount || 0) > 0
                        ? "Cannot delete a category with assigned products"
                        : "Delete category"
                    }
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-red-600 bg-white border border-gray-200 rounded-lg hover:bg-blue-500 hover:border-blue-300 transition disabled:text-gray-300 disabled:bg-gray-50 disabled:cursor-not-allowed"
                  >
                    <Trash2 size={13} />
                    {deletingId === cat._id ? "Deleting..." : "Delete"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 px-4">
            <div className="w-14 h-14 mx-auto mb-4 rounded-xl bg-gray-100 flex items-center justify-center text-gray-400">
              <FolderOpen size={26} />
            </div>

            <p className="text-gray-800 font-semibold">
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
