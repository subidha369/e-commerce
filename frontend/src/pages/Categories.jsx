import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import axios from "axios";
import ProductCard from "../components/ProductCard.jsx";

export default function PublicCategories() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedCategory = searchParams.get("category") || "";

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (selectedCategory && allProducts.length > 0) {
      const filtered = allProducts.filter(
        (p) => p.category?.toLowerCase() === selectedCategory.toLowerCase()
      );
      setProducts(filtered);
    } else {
      setProducts([]);
    }
  }, [selectedCategory, allProducts]);

  const fetchData = async () => {
    try {
      setLoading(true);
      
      // Fetch categories
      const catRes = await axios.get("/products/categories");
      setCategories(catRes.data || []);
      
      // For categories page, we need all products to filter by category
      // You can increase limit to a large number or implement better approach
      const prodRes = await axios.get("/products?page=1&limit=4");
      
      if (prodRes.data.success) {
        setAllProducts(prodRes.data.products || []);
      } else if (Array.isArray(prodRes.data)) {
        setAllProducts(prodRes.data);
      } else {
        setAllProducts([]);
      }
    } catch (err) {
      console.error("Failed to load data:", err);
      setCategories([]);
      setAllProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryClick = (categoryName) => {
    setSearchParams({ category: categoryName });
  };

  const getCategoryGradient = (name) => {
    const gradients = [
      "from-gray-700 to-gray-900",
      "from-slate-700 to-slate-900",
      "from-zinc-700 to-zinc-900",
      "from-stone-700 to-stone-900",
      "from-neutral-700 to-neutral-900",
    ];
    const index = (name || "a").charCodeAt(0) % gradients.length;
    return gradients[index];
  };

  const getCategoryEmoji = (name) => {
    const emojiMap = {
      smartphones: "📱", phones: "📱", mobile: "📱", "iphone": "📱", "android": "📱",
      laptops: "💻", computers: "🖥️", pc: "🖥️", "macbook": "💻",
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
      <div className="flex justify-center items-center min-h-screen bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-14 w-14 border-4 border-gray-200 border-t-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-500 font-medium">Loading categories...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <h1 className="text-4xl lg:text-5xl font-black text-gray-900 mb-3 text-center">
            {selectedCategory ? selectedCategory : "Shop by Category"}
          </h1>
          <p className="text-gray-500 text-lg text-center">
            {selectedCategory 
              ? `${products.length} products found in ${selectedCategory}` 
              : `${categories.length} categories available`}
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Category Tabs */}
        <div className="flex flex-wrap justify-center gap-3 mb-12">
          <button
            onClick={() => setSearchParams({})}
            className={`px-6 py-3 rounded-full text-sm font-semibold transition-all ${
              !selectedCategory
                ? "bg-primary-600 text-white shadow-lg"
                : "bg-white text-gray-600 hover:bg-gray-100 border border-gray-200"
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat.name}
              onClick={() => handleCategoryClick(cat.name)}
              className={`px-6 py-3 rounded-full text-sm font-semibold transition-all ${
                selectedCategory === cat.name
                  ? "bg-primary-600 text-white shadow-lg"
                  : "bg-white text-gray-600 hover:bg-gray-100 border border-gray-200"
              }`}
            >
              {getCategoryEmoji(cat.name)} {cat.name}
            </button>
          ))}
        </div>

        {/* Show Products if Category Selected */}
        {selectedCategory ? (
          products.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {products.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          ) : (
            <div className="text-center py-20 bg-white rounded-2xl shadow-sm border border-gray-100">
              <span className="text-7xl block mb-6">📦</span>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">No products found</h3>
              <p className="text-gray-500 text-lg">No products in {selectedCategory} yet</p>
              <button
                onClick={() => setSearchParams({})}
                className="mt-6 px-6 py-3 bg-primary-600 text-white rounded-full font-semibold hover:bg-primary-700 transition"
              >
                View All Categories
              </button>
            </div>
          )
        ) : (
          /* Show Category Cards */
          <>
            {categories.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {categories.map((cat) => (
                  <div
                    key={cat.name}
                    onClick={() => handleCategoryClick(cat.name)}
                    className="group bg-white rounded-2xl shadow-sm border border-gray-200 hover:shadow-xl hover:border-primary-200 transition-all duration-300 overflow-hidden hover:-translate-y-1 cursor-pointer"
                  >
                    <div className={`h-2 bg-gradient-to-r ${getCategoryGradient(cat.name)}`}></div>
                    <div className="p-6 text-center">
                      <span className="text-5xl block mb-4 group-hover:scale-110 transition-transform duration-300">
                        {getCategoryEmoji(cat.name)}
                      </span>
                      <h3 className="font-bold text-gray-900 text-lg mb-2">{cat.name}</h3>
                      <span className="text-sm text-gray-500 bg-gray-100 px-4 py-1 rounded-full">
                        {cat.productCount || 0} products
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-20 bg-white rounded-2xl shadow-sm border border-gray-100">
                <span className="text-7xl block mb-6">📂</span>
                <h3 className="text-2xl font-bold text-gray-900 mb-3">No categories yet</h3>
                <p className="text-gray-500 text-lg">Check back later</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}