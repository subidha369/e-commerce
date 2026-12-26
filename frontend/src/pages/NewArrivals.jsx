
import { useState, useEffect } from "react";
import axios from "axios";
import ProductCard from "../components/ProductCard.jsx";

export default function NewArrivals() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);
  const limit = 8;

  useEffect(() => {
    fetchNewArrivals();
  }, [currentPage]);

  const fetchNewArrivals = async () => {
    setLoading(true);
    try {
      const res = await axios.get(
        `/products/new-arrivals?page=${currentPage}&limit=${limit}`
      );

      if (res.data.success) {
        setProducts(res.data.products);
        setTotalProducts(res.data.pagination.totalProducts);
        setTotalPages(res.data.pagination.totalPages);
      } else {
        setProducts([]);
        setTotalProducts(0);
        setTotalPages(1);
      }
    } catch (error) {
      console.error("Error fetching new arrivals:", error);
      setProducts([]);
      setTotalProducts(0);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const getPageNumbers = () => {
    const pages = [];
    const maxVisible = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxVisible / 2));
    let endPage = Math.min(totalPages, startPage + maxVisible - 1);

    if (endPage - startPage + 1 < maxVisible) {
      startPage = Math.max(1, endPage - maxVisible + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }

    return pages;
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-10">
          <span className="text-gray-800 font-semibold text-sm uppercase tracking-wider bg-gray-200 px-4 py-1.5 rounded-full inline-block mb-4">
            Just Dropped
          </span>

          <h1 className="text-4xl md:text-4xl font-black text-gray-900 mb-4">
            New Arrivals
          </h1>

          <p className="text-gray-600 text-base max-w-2xl mx-auto">
            Be the first to grab the latest gadgets and accessories
          </p>

          {!loading && totalProducts > 0 && (
            <p className="text-gray-500 text-sm mt-3">
              Showing {((currentPage - 1) * limit) + 1} -{" "}
              {Math.min(currentPage * limit, totalProducts)} of {totalProducts} products
            </p>
          )}
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="w-16 h-16 border-4 border-gray-200 border-t-gray-800 rounded-full animate-spin"></div>
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl shadow-sm border border-gray-100">
            <span className="text-8xl block mb-4">📦</span>
            <p className="text-gray-500 text-xl font-medium">
              No new arrivals yet.
            </p>
            <p className="text-gray-400 mt-2">
              Check back soon for the latest products!
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {products.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>

            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-2 mt-12">
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="px-4 py-2 rounded-lg bg-white border border-gray-300 text-gray-700 font-medium hover:bg-gray-100 hover:border-gray-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center gap-1"
                >
                  <span>←</span>
                  <span className="hidden sm:inline">Previous</span>
                </button>

                <div className="flex gap-1">
                  {getPageNumbers().map((pageNum) => (
                    <button
                      key={pageNum}
                      onClick={() => handlePageChange(pageNum)}
                      className={`w-10 h-10 rounded-lg font-semibold transition-all duration-200 ${
                        currentPage === pageNum
                          ? "bg-gray-900 text-white shadow-md"
                          : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-100 hover:border-gray-500"
                      }`}
                    >
                      {pageNum}
                    </button>
                  ))}
                </div>

                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="px-4 py-2 rounded-lg bg-white border border-gray-300 text-gray-700 font-medium hover:bg-gray-100 hover:border-gray-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center gap-1"
                >
                  <span className="hidden sm:inline">Next</span>
                  <span>→</span>
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
