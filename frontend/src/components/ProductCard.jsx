
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useCart } from "../context/CartContext";
import { getProductImageUrl } from "../utils/imageUrl";

export default function ProductCard({ product }) {
  const { user, isInCart, addToCart, fetchCart } = useCart();
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const inCart = isInCart(product._id);
  console.log("Saved image path:", product.image);
console.log("Image display URL:", getProductImageUrl(product.image));
  const stock = product.stock || 0;

  const handleAdd = async (e) => {
    e.stopPropagation();

    if (!user) return navigate("/login");
    if (stock <= 0 || inCart || loading) return;

    setLoading(true);

    try {
      const result = await addToCart(product._id);

      if (result?.success) {
        await fetchCart();
        toast.success("Added to cart");
      }
    } catch (error) {
      toast.error(error.message || "Could not add to cart");
    } finally {
      setLoading(false);
    }
  };

  const category =
    typeof product.category === "object"
      ? product.category?.name
      : product.category;

  return (
    <div
      onClick={() => navigate(`/products/${product._id}`)}
      className="group overflow-hidden rounded-2xl border border-gray-200 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-gray-300 hover:shadow-lg cursor-pointer"
    >
      {/* Product Image */}
      <div className="relative h-56 overflow-hidden bg-gray-50">
        <img
          src={getProductImageUrl(product.image)}
          alt={product.name}
          onError={(e) => {
            e.currentTarget.src =
              "https://placehold.co/600x500/f7f7f7/999999?text=No+Image";
          }}
          className="h-full w-full object-contain p-5 transition-transform duration-500 group-hover:scale-105"
        />

        {stock <= 0 ? (
          <span className="absolute left-4 top-4 rounded-full bg-black px-3 py-1.5 text-[10px] font-semibold tracking-wide text-white">
            OUT OF STOCK
          </span>
        ) : stock <= 5 ? (
          <span className="absolute left-4 top-4 rounded-full border border-gray-200 bg-white px-3 py-1.5 text-[10px] font-semibold tracking-wide text-gray-700">
            LOW STOCK
          </span>
        ) : null}
      </div>

      {/* Product Information */}
      <div className="p-5">
        <div className="mb-3 flex items-center justify-between gap-3">
          <span className="truncate text-[10px] font-semibold uppercase tracking-widest text-[#BE1E2D]">
            {category || "Uncategorized"}
          </span>

          <span className="shrink-0 text-[10px] text-gray-400">
            GH / {String(product._id).slice(-4).toUpperCase()}
          </span>
        </div>

        <h3 className="mb-2 line-clamp-1 text-base font-semibold text-gray-900 transition-colors group-hover:text-[#BE1E2D]">
          {product.name}
        </h3>

        <p className="line-clamp-2 min-h-[40px] text-sm leading-relaxed text-gray-500">
          {product.description || "No description available."}
        </p>

        <div className="mb-4 mt-5 flex items-center justify-between gap-2">
          <span className="text-xl font-bold text-gray-900">
            रू{product.price?.toLocaleString("en-IN")}
          </span>

          {stock > 0 && stock <= 5 && (
            <span className="text-xs text-gray-500">
              Only {stock} left
            </span>
          )}
        </div>

        <button
          onClick={handleAdd}
          disabled={stock <= 0 || inCart || loading}
          className={`w-full rounded-lg py-3.5 text-xs font-semibold tracking-widest transition-all active:scale-[0.98] ${
            stock <= 0
              ? "cursor-not-allowed bg-gray-100 text-gray-400"
              : inCart
              ? "cursor-not-allowed border border-gray-200 bg-gray-50 text-gray-500"
              : "bg-black text-white hover:bg-[#BE1E2D]"
          }`}
        >
          {loading
            ? "ADDING..."
            : stock <= 0
            ? "SOLD OUT"
            : inCart
            ? "IN CART"
            : "ADD TO CART"}
        </button>
      </div>
    </div>
  );
}
