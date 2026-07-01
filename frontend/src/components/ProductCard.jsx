import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useCart } from "../context/CartContext";

export default function ProductCard({ product }) {
  const { 
    user, 
    isInCart, 
    addToCart, 
    fetchCart,
    loading: cartLoading 
  } = useCart();
  
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Check if product is in cart using context
  const inCart = isInCart(product._id);

  const handleAdd = async (e) => {
    e.stopPropagation();
    
    if (!user) {
      navigate("/login");
      return;
    }

    setLoading(true);
    try {
      const result = await addToCart(product._id);
      if (result.success) {
        toast.success("Added to cart!");
        await fetchCart(); // Refresh cart to update badge
      }
    } catch (error) {
      toast.error(error || "Could not add to cart");
    } finally {
      setLoading(false);
    }
  };

  const goToDetail = () => {
    navigate(`/products/${product._id}`);
  };

  return (
    <div
      onClick={goToDetail}
      className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-xl hover:border-primary-200 transition-all duration-300 group cursor-pointer transform hover:-translate-y-1"
    >
      {/* Image Container */}
      <div className="relative overflow-hidden h-48 bg-gray-50">
        <img
          src={product.image || "https://placehold.co/400x300/fafafa/cccccc?text=No+Image"}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
        />
        
        {/* Stock Badge */}
        {(product.stock === 0) && (
          <div className="absolute top-3 left-3 bg-gray-900 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg">
            Out of Stock
          </div>
        )}
        
        {/* Low Stock Badge */}
        {product.stock > 0 && product.stock <= 3 && (
          <div className="absolute top-3 left-3 bg-amber-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg">
            Only {product.stock} left
          </div>
        )}
        
        {/* Hover Overlay */}
        <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
          <span className="text-white font-semibold text-sm bg-black/40 backdrop-blur-sm px-5 py-2.5 rounded-full border border-white/20">
            View Details →
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-5">
        {/* Category Badge */}
        <span className="text-xs font-semibold text-primary-600 bg-primary-50 px-3 py-1 rounded-full inline-block mb-3 uppercase tracking-wide">
          {product.category || "General"}
        </span>

        {/* Product Name */}
        <h3 className="font-bold text-gray-900 text-base mb-2 line-clamp-1 group-hover:text-primary-700 transition-colors">
          {product.name}
        </h3>

        {/* Description Preview */}
        {product.description && (
          <p className="text-sm text-gray-500 mb-4 line-clamp-1 leading-relaxed">
            {product.description.length > 80 
              ? product.description.substring(0, 80) + "..." 
              : product.description}
          </p>
        )}

        {/* Price + Cart Button */}
        <div className="flex items-center justify-between mt-auto pt-2 border-t border-gray-50">
          <div>
            <span className="font-bold text-lg text-gray-900">
              रू{product.price?.toLocaleString("en-IN")}
            </span>
            {product.stock > 0 && product.stock <= 5 && product.stock > 3 && (
              <span className="block text-xs text-amber-600 font-medium mt-0.5">
                Only {product.stock} left
              </span>
            )}
          </div>

          <button
            onClick={handleAdd}
            disabled={loading || inCart || product.stock === 0 || cartLoading}
            className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 flex items-center gap-2 ${
              inCart
                ? "bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-default"
                : product.stock === 0
                ? "bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200"
                : "bg-primary-600 hover:bg-primary-700 text-white shadow-lg shadow-primary-600/20 hover:shadow-xl hover:shadow-primary-600/30 active:scale-95"
            }`}
          >
            {loading ? (
              <span className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></span>
            ) : inCart ? (
              <>
                <span>✓</span> In Cart
              </>
            ) : product.stock === 0 ? (
              "Sold Out"
            ) : (
              <>
                <span>🛒</span> Add
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}