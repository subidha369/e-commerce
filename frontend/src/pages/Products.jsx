
import { useEffect, useState } from "react";
import axios from "axios";
import ProductCard from "../components/ProductCard.jsx";

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState("default");

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);
  const [categories, setCategories] = useState(["All"]);

  const limit = 8;

  // Fetch products when filters or page change
  useEffect(() => {
    const timer = setTimeout(async () => {
      try {
        setLoading(true);

        const params = {
          page: currentPage,
          limit,
          search: searchTerm.trim(),
          sortBy: sortBy === "default" ? "createdAt" :
            sortBy === "price-low" || sortBy === "price-high" ? "price" : "name",
          sortOrder: sortBy === "price-low" ? "asc" :
            sortBy === "price-high" ? "desc" : "asc",
        };

        if (selectedCategory !== "All") {
          params.category = selectedCategory;
        }

        const res = await axios.get("/products", { params });

        if (res.data.success) {
          setProducts(res.data.products || []);
          setTotalProducts(res.data.pagination?.totalProducts || 0);
          setTotalPages(res.data.pagination?.totalPages || 1);
        } else {
          setProducts([]);
          setTotalProducts(0);
          setTotalPages(1);
        }
      } catch (error) {
        console.error("Failed to fetch products:", error);
        setProducts([]);
        setTotalProducts(0);
        setTotalPages(1);
      } finally {
        setLoading(false);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [currentPage, selectedCategory, sortBy, searchTerm]);

  // Fetch categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await axios.get("/products/categories");

        if (Array.isArray(res.data)) {
          setCategories(["All", ...res.data.map((cat) => cat.name)]);
        } else if (Array.isArray(res.data?.categories)) {
          setCategories(["All", ...res.data.categories.map((cat) => cat.name)]);
        }
      } catch (error) {
        console.error("Failed to fetch categories:", error);
      }
    };

    fetchCategories();
  }, []);

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedCategory, sortBy]);

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const getPageNumbers = () => {
    const pages = [];
    const maxVisible = 5;

    let startPage = Math.max(
      1,
      currentPage - Math.floor(maxVisible / 2)
    );

    let endPage = Math.min(
      totalPages,
      startPage + maxVisible - 1
    );

    if (endPage - startPage + 1 < maxVisible) {
      startPage = Math.max(1, endPage - maxVisible + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }

    return pages;
  };

  const clearFilters = () => {
    setSearchTerm("");
    setSelectedCategory("All");
    setSortBy("default");
    setCurrentPage(1);
  };

  const hasFilters =
    searchTerm || selectedCategory !== "All" || sortBy !== "default";

  return (
    <div className="min-h-screen bg-white text-[#080808]">

      {/* PAGE HERO */}
      <section className="bg-[#080808] text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.06]">
          <div className="absolute -right-20 -top-40 w-[500px] h-[500px] rounded-full border border-white" />
          <div className="absolute -right-5 -top-24 w-[350px] h-[350px] rounded-full border border-white" />
        </div>

        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-9 sm:py-11 lg:py-12 relative z-10">
          <div className="text-[10px] tracking-[0.3em] font-bold text-[#AFAFAF] uppercase mb-4">
            GADGETHUB / COLLECTION
          </div>

          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-5">
            <div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-[1.08]">
                Find your next{" "}
                <span className="text-[#999999]">upgrade.</span>
              </h1>

              <p className="text-white/60 mt-3 text-sm max-w-md leading-relaxed">
                Explore technology designed to move your everyday life forward.
                Discover something worth owning.
              </p>
            </div>

            <div className="md:text-right">
              <p className="text-3xl lg:text-4xl font-semibold tabular-nums">
                {totalProducts.toString().padStart(2, "0")}
              </p>
              <p className="text-[10px] tracking-[0.2em] text-white/50 uppercase mt-1">
                Products available
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* MAIN CONTENT */}
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-12 lg:py-16">

        {/* SECTION HEADING */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-[10px] font-bold tracking-[0.25em] text-[#888888] uppercase mb-3">
              Explore the collection
            </p>

            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              All products<span className="text-[#999999]">.</span>
            </h2>
          </div>

          <p className="text-xs text-[#888888]">
            Quality technology. Carefully selected.
          </p>
        </div>

        {/* FILTER BAR */}
        <div className="bg-[#FAFAFA] border border-[#E8E8E8] rounded-2xl p-4 sm:p-5 mb-8">
          <div className="flex flex-col lg:flex-row gap-3">

            {/* SEARCH */}
            <div className="flex-1 relative">
              <svg
                className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#888888]"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <circle cx="11" cy="11" r="7" strokeWidth="1.7" />
                <path d="m16 16 4 4" strokeWidth="1.7" />
              </svg>

              <input
                type="text"
                placeholder="Search for products..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-white border border-[#E5E5E5] rounded-xl pl-11 pr-4 py-3.5 text-sm text-[#080808] placeholder:text-[#999999] outline-none focus:border-[#080808] transition-colors"
              />
            </div>

            {/* CATEGORY */}
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="bg-white border border-[#E5E5E5] rounded-xl px-4 py-3.5 text-sm text-[#080808] outline-none focus:border-[#080808] cursor-pointer"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === "All" ? "All Categories" : cat}
                </option>
              ))}
            </select>

            {/* SORT */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-white border border-[#E5E5E5] rounded-xl px-4 py-3.5 text-sm text-[#080808] outline-none focus:border-[#080808] cursor-pointer"
            >
              <option value="default">Newest First</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="name">Name: A-Z</option>
            </select>
          </div>
        </div>

        {/* RESULTS INFO */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-7">
          <p className="text-sm text-[#777777]">
            Showing{" "}
            <span className="font-bold text-[#080808]">
              {products.length}
            </span>{" "}
            of{" "}
            <span className="font-bold text-[#080808]">
              {totalProducts}
            </span>{" "}
            products

            {selectedCategory !== "All" && (
              <span className="text-[#080808]">
                {" "} / {selectedCategory}
              </span>
            )}

            {searchTerm && (
              <span className="text-[#080808]">
                {" "} / "{searchTerm}"
              </span>
            )}
          </p>

          {hasFilters && (
            <button
              onClick={clearFilters}
              className="text-xs font-bold tracking-wide text-[#080808] border-b border-[#080808] pb-1 hover:text-[#777777] hover:border-[#777777] transition-colors"
            >
              CLEAR FILTERS ×
            </button>
          )}
        </div>

        {/* PRODUCT GRID */}
        {loading ? (
          <div className="flex justify-center items-center py-28">
            <div className="w-10 h-10 border-[3px] border-[#E8E8E8] border-t-[#080808] rounded-full animate-spin" />
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-24 border border-[#E8E8E8] rounded-2xl bg-[#FAFAFA]">
            <div className="text-[10px] tracking-[0.25em] text-[#999999] uppercase mb-5">
              No results
            </div>

            <h3 className="text-2xl font-bold text-[#080808] mb-3">
              Nothing here yet.
            </h3>

            <p className="text-sm text-[#777777] mb-7">
              {searchTerm
                ? `No products found for "${searchTerm}".`
                : "Try exploring another category."}
            </p>

            <button
              onClick={clearFilters}
              className="bg-[#080808] text-white px-7 py-3 rounded-xl text-xs font-bold tracking-wider hover:bg-white hover:text-[#080808] border border-[#080808] transition-all"
            >
              VIEW ALL PRODUCTS
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 lg:gap-6">
              {products.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>

            {/* PAGINATION */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-2 mt-16 pt-8 border-t border-[#E8E8E8]">

                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="px-4 py-3 rounded-xl border border-[#E5E5E5] text-xs font-semibold hover:bg-[#080808] hover:text-white hover:border-[#080808] disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                >
                  ← <span className="hidden sm:inline ml-1">Previous</span>
                </button>

                <div className="flex gap-1.5">
                  {getPageNumbers().map((pageNum) => (
                    <button
                      key={pageNum}
                      onClick={() => handlePageChange(pageNum)}
                      className={`w-10 h-10 rounded-xl text-xs font-bold transition-all ${
                        currentPage === pageNum
                          ? "bg-[#080808] text-white"
                          : "bg-white border border-[#E5E5E5] text-[#080808] hover:bg-[#E8E8E8]"
                      }`}
                    >
                      {pageNum}
                    </button>
                  ))}
                </div>

                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="px-4 py-3 rounded-xl border border-[#E5E5E5] text-xs font-semibold hover:bg-[#080808] hover:text-white hover:border-[#080808] disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                >
                  <span className="hidden sm:inline mr-1">Next</span> →
                </button>

              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
