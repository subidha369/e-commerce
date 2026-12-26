
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import axios from "axios";
import ProductCard from "../components/ProductCard.jsx";

const PRODUCTS_PER_PAGE = 8;

export default function PublicCategories() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalProducts: 0,
    hasNextPage: false,
    hasPrevPage: false,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchParams, setSearchParams] = useSearchParams();

  const selectedCategory = searchParams.get("category") || "";
  const currentPage = Math.max(
    1,
    Number(searchParams.get("page")) || 1
  );

  // Fetch categories once
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await axios.get("/products/categories");

        const categoryData = Array.isArray(response.data)
          ? response.data
          : response.data?.categories || [];

        setCategories(categoryData);
      } catch (err) {
        console.error("Failed to load categories:", err);
        setError("Unable to load categories.");
      }
    };

    fetchCategories();
  }, []);

  // Fetch products whenever category or page changes
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const params = {
          page: currentPage,
          limit: PRODUCTS_PER_PAGE,
        };

        if (selectedCategory) {
          params.category = selectedCategory;
        }

        const response = await axios.get("/products", { params });

        if (!response.data.success) {
          throw new Error(
            response.data.message || "Failed to load products"
          );
        }

        setProducts(response.data.products || []);

        setPagination({
          currentPage:
            response.data.pagination?.currentPage || currentPage,
          totalPages: response.data.pagination?.totalPages || 1,
          totalProducts: response.data.pagination?.totalProducts || 0,
          hasNextPage:
            response.data.pagination?.hasNextPage || false,
          hasPrevPage:
            response.data.pagination?.hasPrevPage || false,
        });
      } catch (err) {
        console.error("Failed to load products:", err);
        setProducts([]);
        setPagination({
          currentPage: 1,
          totalPages: 1,
          totalProducts: 0,
          hasNextPage: false,
          hasPrevPage: false,
        });
        setError("Unable to load products. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [selectedCategory, currentPage]);

  // Select category and reset pagination
  const handleCategoryClick = (categoryName) => {
    setSearchParams({
      category: categoryName,
      page: "1",
    });
  };

  // Show all products and reset pagination
  const showAllProducts = () => {
    setSearchParams({});
  };

  // Change page while keeping selected category
  const handlePageChange = (page) => {
    if (page < 1 || page > pagination.totalPages) return;

    const params = {};

    if (selectedCategory) {
      params.category = selectedCategory;
    }

    params.page = String(page);

    setSearchParams(params);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const getCategoryEmoji = (name) => {
    const emojiMap = {
      smartphones: "📱",
      phones: "📱",
      mobile: "📱",
      iphone: "📱",
      android: "📱",
      laptops: "💻",
      computers: "🖥️",
      pc: "🖥️",
      macbook: "💻",
      audio: "🎧",
      headphones: "🎧",
      earphones: "🎧",
      speakers: "🔊",
      wearables: "⌚",
      watches: "⌚",
      smartwatch: "⌚",
      smarthome: "🏠",
      home: "🏠",
      gaming: "🎮",
      games: "🎮",
      cameras: "📷",
      camera: "📷",
      photography: "📸",
      accessories: "🔌",
      charger: "🔌",
      cables: "🔌",
    };

    return emojiMap[name?.trim().toLowerCase()] || "📦";
  };

  const startProduct =
    pagination.totalProducts === 0
      ? 0
      : (pagination.currentPage - 1) * PRODUCTS_PER_PAGE + 1;

  const endProduct = Math.min(
    pagination.currentPage * PRODUCTS_PER_PAGE,
    pagination.totalProducts
  );

  if (loading && categories.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-gray-200 border-t-red-700 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-500 font-medium">
            Loading categories...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Page Header */}
      <section className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center">
            <p className="text-sm font-bold uppercase tracking-widest text-red-700 mb-3">
              GadgetHub Collection
            </p>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-gray-900">
              {selectedCategory || "Shop by Category"}
            </h1>

            <p className="mt-4 text-gray-500 max-w-2xl mx-auto">
              Explore our collection of electronics, gadgets and
              accessories. Find the right technology for your everyday needs.
            </p>

            <div className="mt-6 flex justify-center gap-8">
              <div>
                <p className="text-2xl font-bold text-gray-900">
                  {categories.length}
                </p>
                <p className="text-xs text-gray-500">Categories</p>
              </div>

              <div className="w-px bg-gray-200" />

              <div>
                <p className="text-2xl font-bold text-gray-900">
                  {pagination.totalProducts}
                </p>
                <p className="text-xs text-gray-500">
                  {selectedCategory ? "Category Products" : "Total Products"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

        {/* Error Message */}
        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
            {error}
            <button
              onClick={() => window.location.reload()}
              className="ml-3 font-bold underline"
            >
              Try again
            </button>
          </div>
        )}

        {/* Category Navigation */}
        <section className="mb-10">
          <div className="mb-5">
            <h2 className="text-xl font-bold text-gray-900">
              Browse Categories
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              Choose a category to explore its products.
            </p>
          </div>

          <div className="flex gap-3 overflow-x-auto pb-3">
            <button
              onClick={showAllProducts}
              className={`shrink-0 px-5 py-3 rounded-lg text-sm font-semibold transition ${
                !selectedCategory
                  ? "bg-red-700 text-white"
                  : "bg-white border border-gray-200 text-gray-700 hover:border-red-700"
              }`}
            >
              All Products
            </button>

            {categories.map((cat) => (
              <button
                key={cat._id || cat.name}
                onClick={() => handleCategoryClick(cat.name)}
                className={`shrink-0 px-5 py-3 rounded-lg text-sm font-semibold transition ${
                  selectedCategory.toLowerCase() ===
                  cat.name.toLowerCase()
                    ? "bg-red-700 text-white"
                    : "bg-white border border-gray-200 text-gray-700 hover:border-red-700"
                }`}
              >
                {getCategoryEmoji(cat.name)} {cat.name}
              </button>
            ))}
          </div>
        </section>

        {/* Category Cards */}
        {!selectedCategory && categories.length > 0 && (
          <section className="mb-12">
            <h2 className="text-xl font-bold text-gray-900 mb-5">
              Explore Our Categories
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {categories.map((cat) => (
                <button
                  key={cat._id || cat.name}
                  onClick={() => handleCategoryClick(cat.name)}
                  className="group bg-white border border-gray-200 rounded-xl p-5 text-left hover:border-red-300 hover:shadow-md transition"
                >
                  <div className="w-12 h-12 rounded-xl bg-gray-100 flex items-center justify-center text-2xl mb-4 group-hover:bg-red-50 transition">
                    {getCategoryEmoji(cat.name)}
                  </div>

                  <h3 className="font-bold text-gray-900 group-hover:text-red-700 transition">
                    {cat.name}
                  </h3>

                  <p className="text-sm text-gray-500 mt-1">
                    {cat.productCount || 0} products
                  </p>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Products Section */}
        <section>
          <div className="flex flex-wrap items-end justify-between gap-3 mb-6 border-b border-gray-200 pb-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900">
                {selectedCategory
                  ? `${selectedCategory} Products`
                  : "All Products"}
              </h2>

              <p className="text-sm text-gray-500 mt-1">
                {loading
                  ? "Loading products..."
                  : `Showing ${startProduct}–${endProduct} of ${pagination.totalProducts} products`}
              </p>
            </div>

            {selectedCategory && (
              <button
                onClick={showAllProducts}
                className="text-sm font-semibold text-red-700 hover:text-red-800"
              >
                View all products →
              </button>
            )}
          </div>

          {loading ? (
            <div className="py-16 text-center">
              <div className="w-10 h-10 border-4 border-gray-200 border-t-red-700 rounded-full animate-spin mx-auto mb-3" />
              <p className="text-gray-500">Loading products...</p>
            </div>
          ) : products.length > 0 ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {products.map((product) => (
                  <ProductCard
                    key={product._id}
                    product={product}
                  />
                ))}
              </div>

              {/* Pagination */}
              {pagination.totalPages > 1 && (
                <div className="flex flex-wrap items-center justify-center gap-3 mt-12">

                  <button
                    onClick={() =>
                      handlePageChange(pagination.currentPage - 1)
                    }
                    disabled={!pagination.hasPrevPage}
                    className="px-5 py-2.5 rounded-lg border border-gray-300 bg-white text-gray-700 font-medium disabled:opacity-40 disabled:cursor-not-allowed hover:border-red-700 transition"
                  >
                    ← Previous
                  </button>

                  <div className="flex items-center gap-2">
                    {Array.from(
                      { length: pagination.totalPages },
                      (_, index) => index + 1
                    ).map((page) => (
                      <button
                        key={page}
                        onClick={() => handlePageChange(page)}
                        className={`w-10 h-10 rounded-lg font-semibold transition ${
                          pagination.currentPage === page
                            ? "bg-red-700 text-white"
                            : "bg-white border border-gray-200 text-gray-700 hover:border-red-700"
                        }`}
                      >
                        {page}
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={() =>
                      handlePageChange(pagination.currentPage + 1)
                    }
                    disabled={!pagination.hasNextPage}
                    className="px-5 py-2.5 rounded-lg border border-gray-300 bg-white text-gray-700 font-medium disabled:opacity-40 disabled:cursor-not-allowed hover:border-red-700 transition"
                  >
                    Next →
                  </button>
                </div>
              )}

              <p className="text-center text-sm text-gray-500 mt-4">
                Page {pagination.currentPage} of {pagination.totalPages}
              </p>
            </>
          ) : (
            <div className="bg-white border border-gray-200 rounded-xl text-center py-16 px-4">
              <div className="text-5xl mb-4">
                {selectedCategory ? "📦" : "🛍️"}
              </div>

              <h3 className="text-xl font-bold text-gray-900">
                {selectedCategory
                  ? "No products found in this category"
                  : "No products available"}
              </h3>

              <p className="text-gray-500 mt-2">
                {selectedCategory
                  ? `There are currently no products listed under ${selectedCategory}.`
                  : "Please check back later for new products."}
              </p>

              {selectedCategory && (
                <button
                  onClick={showAllProducts}
                  className="mt-6 px-6 py-3 rounded-lg bg-red-700 text-white font-semibold hover:bg-red-800 transition"
                >
                  Browse All Products
                </button>
              )}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
