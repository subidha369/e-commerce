
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useCart } from "../context/CartContext";

export default function ProductCard({ product }) {
  const { user, isInCart, addToCart, fetchCart } = useCart();
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const inCart = isInCart(product._id);
  const stock = product.stock || 0;

  const handleAdd = async (e) => {
    e.stopPropagation();

    if (!user) return navigate("/login");
    if (stock <= 0 || inCart || loading) return;

    setLoading(true);
    try {
      const result = await addToCart(product._id);

      if (result?.success) {
        toast.success("Added to cart!");
        await fetchCart();
      }
    } catch (error) {
      toast.error(error.message || "Could not add to cart");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      onClick={() => navigate(`/products/${product._id}`)}
      className="group bg-white border border-[#E8E8E8] rounded-[20px] overflow-hidden cursor-pointer hover:shadow-lg transition-all duration-300"
    >
      <div className="relative h-56 bg-[#F7F7F7] overflow-hidden">
        <img
          src={product.image || "https://placehold.co/400x300/fafafa/cccccc?text=No+Image"}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />

        {stock <= 0 ? (
          <span className="absolute top-4 left-4 bg-black text-white text-[10px] px-3 py-1.5 rounded-full">
            OUT OF STOCK
          </span>
        ) : stock <= 5 ? (
          <span className="absolute top-4 left-4 bg-white text-black text-[10px] px-3 py-1.5 rounded-full">
            LOW STOCK
          </span>
        ) : null}
      </div>

      <div className="p-5">
        <div className="flex justify-between items-center mb-3">
          <span className="text-[10px] uppercase tracking-widest text-gray-500">
            {typeof product.category === "object"
              ? product.category?.name
              : product.category}
          </span>
          <span className="text-[10px] text-gray-400">
            GH / {String(product._id).slice(-4).toUpperCase()}
          </span>
        </div>

        <h3 className="text-base font-semibold text-black mb-2 group-hover:underline">
          {product.name}
        </h3>

        <p className="text-sm text-gray-500 line-clamp-2 min-h-[40px]">
          {product.description}
        </p>

        <div className="flex justify-between items-center mt-5 mb-4">
          <span className="text-xl font-bold text-black">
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
          className={`w-full py-3.5 text-xs font-semibold tracking-widest transition-all active:scale-95 ${
            stock <= 0
              ? "bg-gray-200 text-gray-500 cursor-not-allowed"
              : inCart
              ? "bg-gray-100 text-black border border-gray-300 cursor-not-allowed"
              : "bg-black text-white hover:bg-gray-800"
          }`}
        >
          {loading ? "ADDING..." : stock <= 0 ? "SOLD OUT" : inCart ? "IN CART" : "ADD TO CART"}
        </button>
      </div>
    </div>
  );
}
