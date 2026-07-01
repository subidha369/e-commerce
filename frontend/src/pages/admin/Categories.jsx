import { useState, useEffect } from "react";
import axios from "axios";
import toast from "react-hot-toast";

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newCategory, setNewCategory] = useState("");
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      // ✅ Use /api/products/categories (admin route with credentials)
      const res = await axios.get("/products/categories", { withCredentials: true });
      setCategories(res.data || []);
    } catch (err) {
      console.error("Categories error:", err);
      toast.error("Failed to load categories");
    } finally {
      setLoading(false);
    }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCategory.trim()) return;

    try {
      setAdding(true);
      await axios.post("/products/categories", { name: newCategory.trim() }, { withCredentials: true });
      toast.success("Category added!");
      setNewCategory("");
      fetchCategories();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to add category");
    } finally {
      setAdding(false);
    }
  };

  const handleDeleteCategory = async (name) => {
    if (!window.confirm(`Delete category "${name}"? It will be removed from all products.`)) return;

    try {
      await axios.delete(`/products/categories/${encodeURIComponent(name)}`, { withCredentials: true });
      toast.success("Category deleted");
      fetchCategories();
    } catch (err) {
      toast.error("Failed to delete category");
    }
  };

  const getCategoryGradient = (name) => {
    const gradients = [
      "from-primary-600 to-primary-800",
      "from-blue-600 to-blue-800",
      "from-emerald-600 to-emerald-800",
      "from-purple-600 to-purple-800",
      "from-amber-600 to-amber-800",
      "from-cyan-600 to-cyan-800",
      "from-pink-600 to-pink-800",
      "from-indigo-600 to-indigo-800",
    ];
    const index = (name || "a").charCodeAt(0) % gradients.length;
    return gradients[index];
  };

  const getCategoryEmoji = (name) => {
    const emojiMap = {
      smartphones: "📱", phones: "📱", mobile: "📱",
      laptops: "💻", computers: "🖥️", pc: "🖥️",
      audio: "🎧", headphones: "🎧", earphones: "🎧", speakers: "🔊",
      wearables: "⌚", watches: "⌚", smartwatch: "⌚",
      smarthome: "🏠", home: "🏠",
      gaming: "🎮", games: "🎮",
      cameras: "📷", camera: "📷", photography: "📸",
      accessories: "🔌", charger: "🔌", cables: "🔌",
    };
    const lower = name?.toLowerCase();
    return emojiMap[lower] || "📦";
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-gray-200 border-t-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Categories</h2>
          <p className="text-sm text-gray-500 mt-1">
            {categories.length} categories · Manage product categories
          </p>
        </div>
      </div>

      {/* Add Category Form */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <h3 className="text-lg font-bold text-gray-900 mb-4">Add New Category</h3>
        <form onSubmit={handleAddCategory} className="flex gap-3">
          <input
            type="text"
            placeholder="Enter category name..."
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            className="flex-1 px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none text-sm"
            required
          />
          <button
            type="submit"
            disabled={adding}
            className="px-6 py-3 bg-primary-600 hover:bg-primary-700 disabled:bg-gray-300 text-white rounded-xl font-medium transition shadow-lg shadow-primary-600/20 text-sm whitespace-nowrap"
          >
            {adding ? "Adding..." : "+ Add Category"}
          </button>
        </form>
        <p className="text-xs text-gray-400 mt-2">
          Category will be available in the dropdown when creating products
        </p>
      </div>

      {/* Categories Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {categories.length > 0 ? (
          categories.map((cat) => (
            <div
              key={cat.name}
              className="bg-white rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-all duration-300 group overflow-hidden"
            >
              {/* Color bar at top */}
              <div className={`h-2 bg-gradient-to-r ${getCategoryGradient(cat.name)}`}></div>
              
              <div className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{getCategoryEmoji(cat.name)}</span>
                    <h3 className="font-bold text-gray-900 text-lg">{cat.name}</h3>
                  </div>
                  <button
                    onClick={() => handleDeleteCategory(cat.name)}
                    className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-600 transition-all p-1"
                    title="Delete category"
                  >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
                
                <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-50">
                  <span className="text-sm text-gray-500 flex items-center gap-1">
                    <span>📦</span>
                    {cat.productCount || 0} products
                  </span>
                  <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                    cat.productCount > 0 
                      ? "bg-emerald-50 text-emerald-700" 
                      : "bg-gray-100 text-gray-500"
                  }`}>
                    {cat.productCount > 0 ? "Active" : "Empty"}
                  </span>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full text-center py-12 bg-white rounded-2xl border border-gray-100">
            <span className="text-5xl block mb-4">📂</span>
            <p className="text-gray-500 font-medium text-lg">No categories yet</p>
            <p className="text-gray-400 text-sm mt-1">Add your first category above</p>
          </div>
        )}
      </div>
    </div>
  );
}