import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import axios from "axios";
import ProductCard from "../components/ProductCard.jsx";

const PRODUCTS_PER_PAGE = 8;

const categoryImages = {
  smartphones:
    "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=900&q=85",

  phones:
    "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=900&q=85",

  laptops:
    "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=900&q=85",

  computers:
    "https://images.unsplash.com/photo-1587831990711-23ca6441447b?w=900&q=85",

  audio:
    "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=900&q=85",

  headphones:
    "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=900&q=85",

  wearables:
    "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=900&q=85",

  watches:
    "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=900&q=85",

  "smart watch":
    "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=900&q=85",

  smartwatch:
    "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=900&q=85",

  "smart home":
    "https://images.unsplash.com/photo-1558002038-1055907df827?w=900&q=85",

  gaming:
    "https://images.unsplash.com/photo-1593305841991-05c297ba4575?w=900&q=85",

  cameras:
    "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=900&q=85",

  accessories:
    "https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=900&q=85",
};

const fallbackImages = [
  "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=900&q=85",
   "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=900&q=85",
 "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=900&q=85",
  "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=900&q=85",
  "https://images.unsplash.com/photo-1593305841991-05c297ba4575?w=900&q=85",
  "https://images.unsplash.com/photo-1558002038-1055907df827?w=900&q=85",
  "https://images.unsplash.com/photo-1587831990711-23ca6441447b?w=900&q=85",
  "https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=900&q=85",
];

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
  const currentPage = Math.max(1, Number(searchParams.get("page")) || 1);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await axios.get("/products/categories");
        const data = Array.isArray(response.data)
          ? response.data
          : response.data?.categories || [];

        setCategories(data);
      } catch (err) {
        console.error("Failed to load categories:", err);
        setError("Unable to load categories.");
      }
    };

    fetchCategories();
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const params = {
          page: currentPage,
          limit: PRODUCTS_PER_PAGE,
        };

        if (selectedCategory) params.category = selectedCategory;

        const response = await axios.get("/products", { params });

        if (!response.data.success) {
          throw new Error(response.data.message || "Failed to load products");
        }

        setProducts(response.data.products || []);

        setPagination({
          currentPage: response.data.pagination?.currentPage || currentPage,
          totalPages: response.data.pagination?.totalPages || 1,
          totalProducts: response.data.pagination?.totalProducts || 0,
          hasNextPage: response.data.pagination?.hasNextPage || false,
          hasPrevPage: response.data.pagination?.hasPrevPage || false,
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

  const handleCategoryClick = (name) => {
    setSearchParams({ category: name, page: "1" });
  };

  const showAllProducts = () => setSearchParams({});

  const handlePageChange = (page) => {
    if (page < 1 || page > pagination.totalPages) return;

    setSearchParams({
      ...(selectedCategory && { category: selectedCategory }),
      page: String(page),
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const getCategoryImage = (name, index) =>
    categoryImages[name?.trim().toLowerCase()] ||
    fallbackImages[index % fallbackImages.length];

  const startProduct = pagination.totalProducts
    ? (pagination.currentPage - 1) * PRODUCTS_PER_PAGE + 1
    : 0;

  const endProduct = Math.min(
    pagination.currentPage * PRODUCTS_PER_PAGE,
    pagination.totalProducts
  );

  if (loading && categories.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="w-10 h-10 border-[3px] border-gray-200 border-t-black rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white text-[#080808]">
      {/* HERO SECTION */}
      <section className="bg-[#080808] text-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-12 sm:py-16">
          <p className="text-[10px] font-bold tracking-[0.3em] text-white/50 uppercase mb-5">
            GADGETHUB / COLLECTIONS
          </p>

          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6">
            <div>
              <h1 className="text-3xl sm:text-5xl font-bold tracking-tight">
                {selectedCategory || "Explore Categories"}
                <span className="text-white/40">.</span>
              </h1>

              <p className="text-sm text-white/60 mt-4 max-w-lg leading-relaxed">
                Discover technology designed for your everyday life.
                Explore our collection and find your perfect gadget.
              </p>
            </div>

            <div className="sm:text-right">
              <p className="text-4xl font-semibold">
                {selectedCategory
                  ? pagination.totalProducts
                  : categories.length}
              </p>
              <p className="text-[10px] uppercase tracking-[0.2em] text-white/50 mt-1">
                {selectedCategory ? "Products found" : "Available collections"}
              </p>
            </div>
          </div>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-10 sm:py-14">
        {/* ERROR MESSAGE */}
        {error && (
          <div className="mb-8 p-4 border border-gray-200 bg-gray-50 rounded-xl text-sm">
            <span>{error}</span>
            <button
              onClick={() => window.location.reload()}
              className="ml-3 font-bold underline"
            >
              Try again
            </button>
          </div>
        )}

        {/* SECTION HEADING */}
        <div className="flex flex-wrap items-end justify-between gap-4 mb-7">
          <div>
            <p className="text-[10px] font-bold tracking-[0.25em] text-gray-400 uppercase mb-2">
              Browse our collection
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              {selectedCategory ? "Selected Products" : "Shop by Category"}
              <span className="text-gray-400">.</span>
            </h2>
          </div>

          {selectedCategory && (
            <button
              onClick={showAllProducts}
              className="text-xs font-bold tracking-wide border-b border-black pb-1 hover:text-gray-500 transition"
            >
              VIEW ALL CATEGORIES
            </button>
          )}
        </div>

        {/* CATEGORY FILTERS */}
        <div className="flex gap-2 overflow-x-auto pb-5 mb-9 border-b border-gray-200">
          <button
            onClick={showAllProducts}
            className={`shrink-0 px-5 py-2.5 rounded-full text-xs font-bold transition ${
              !selectedCategory
                ? "bg-black text-white"
                : "border border-gray-200 text-gray-600 hover:bg-black hover:text-white"
            }`}
          >
            All Categories
          </button>

          {categories.map((cat) => (
            <button
              key={cat._id || cat.name}
              onClick={() => handleCategoryClick(cat.name)}
              className={`shrink-0 px-5 py-2.5 rounded-full text-xs font-bold transition ${
                selectedCategory.toLowerCase() === cat.name.toLowerCase()
                  ? "bg-black text-white"
                  : "border border-gray-200 text-gray-600 hover:bg-black hover:text-white"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* CATEGORY CARDS */}
        {!selectedCategory && categories.length > 0 && (
          <section className="mb-14">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {categories.map((cat, index) => (
                <button
                  key={cat._id || cat.name}
                  onClick={() => handleCategoryClick(cat.name)}
                  className="group relative h-[240px] sm:h-[270px] overflow-hidden rounded-2xl bg-black text-left"
                >
                  <img
                    src={getCategoryImage(cat.name, index)}
                    alt={cat.name}
                    loading="lazy"
                    className="absolute inset-0 w-full h-full object-cover opacity-80 transition-transform duration-700 group-hover:scale-110"
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-black/10 group-hover:from-black/95 transition" />

                  <div className="absolute inset-0 p-6 flex flex-col justify-between">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] tracking-[0.2em] font-bold text-white/70">
                        COLLECTION / {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="text-white text-lg transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1">
                        ↗
                      </span>
                    </div>

                    <div>
                      <h3 className="text-2xl font-bold text-white tracking-tight">
                        {cat.name}
                      </h3>

                      <div className="flex justify-between items-center mt-3">
                        <span className="text-xs text-white/70">
                          {cat.productCount || 0} products
                        </span>
                        <span className="text-[10px] font-bold tracking-widest text-white">
                          EXPLORE
                        </span>
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* PRODUCTS */}
        <section>
          <div className="flex flex-wrap justify-between items-end gap-3 mb-6 pb-4 border-b border-gray-200">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold">
                {selectedCategory ? `${selectedCategory} Products` : "All Products"}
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
                className="text-xs font-bold underline underline-offset-4 hover:text-gray-500"
              >
                View all products
              </button>
            )}
          </div>

          {loading ? (
            <div className="py-16 flex justify-center">
              <div className="w-9 h-9 border-[3px] border-gray-200 border-t-black rounded-full animate-spin" />
            </div>
          ) : products.length > 0 ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 lg:gap-6">
                {products.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>

              {/* PAGINATION */}
              {pagination.totalPages > 1 && (
                <div className="flex flex-wrap items-center justify-center gap-3 mt-12">
                  <button
                    onClick={() => handlePageChange(pagination.currentPage - 1)}
                    disabled={!pagination.hasPrevPage}
                    className="px-5 py-2.5 border border-gray-200 rounded-lg text-sm font-semibold disabled:opacity-40 hover:bg-black hover:text-white transition"
                  >
                    Previous
                  </button>

                  <div className="flex flex-wrap justify-center gap-2">
                    {Array.from(
                      { length: pagination.totalPages },
                      (_, index) => index + 1
                    ).map((page) => (
                      <button
                        key={page}
                        onClick={() => handlePageChange(page)}
                        className={`w-10 h-10 rounded-lg text-sm font-bold transition ${
                          pagination.currentPage === page
                            ? "bg-black text-white"
                            : "border border-gray-200 hover:bg-black hover:text-white"
                        }`}
                      >
                        {page}
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={() => handlePageChange(pagination.currentPage + 1)}
                    disabled={!pagination.hasNextPage}
                    className="px-5 py-2.5 border border-gray-200 rounded-lg text-sm font-semibold disabled:opacity-40 hover:bg-black hover:text-white transition"
                  >
                    Next
                  </button>
                </div>
              )}

              <p className="text-center text-xs text-gray-400 mt-4">
                Page {pagination.currentPage} of {pagination.totalPages}
              </p>
            </>
          ) : (
            <div className="text-center py-20 bg-gray-50 rounded-2xl border border-gray-200">
              <p className="text-[10px] tracking-[0.25em] text-gray-400 uppercase mb-4">
                Collection unavailable
              </p>
              <h3 className="text-2xl font-bold">No products found.</h3>
              <p className="text-sm text-gray-500 mt-3">
                {selectedCategory
                  ? `No products are currently available in ${selectedCategory}.`
                  : "Please check back later for new products."}
              </p>

              {selectedCategory && (
                <button
                  onClick={showAllProducts}
                  className="mt-6 px-7 py-3 bg-black text-white rounded-lg text-xs font-bold hover:bg-gray-700 transition"
                >
                  VIEW ALL CATEGORIES
                </button>
              )}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}