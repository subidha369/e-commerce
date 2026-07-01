import { useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";

export default function CartItem({ item, onCartUpdate }) {
  const [loading, setLoading] = useState({ increase: false, decrease: false, delete: false });
  const product = item.product;

  const handleIncrease = async () => {
    setLoading(prev => ({ ...prev, increase: true }));
    try {
      await axios.put(`/cart/increase/${product._id}`, {}, {
        withCredentials: true
      });
      if (onCartUpdate) onCartUpdate();
    } catch (err) {
      toast.error(err.response?.data?.message || "Stock limit reached");
    } finally {
      setLoading(prev => ({ ...prev, increase: false }));
    }
  };

  const handleDecrease = async () => {
    setLoading(prev => ({ ...prev, decrease: true }));
    try {
      await axios.put(`/cart/decrease/${product._id}`, {}, {
        withCredentials: true
      });
      if (onCartUpdate) onCartUpdate();
    } catch (err) {
      toast.error(err.response?.data?.message || "Minimum quantity reached");
    } finally {
      setLoading(prev => ({ ...prev, decrease: false }));
    }
  };

  const handleDelete = async () => {
    setLoading(prev => ({ ...prev, delete: true }));
    try {
      await axios.delete(`/cart/remove/${product._id}`, {
        withCredentials: true
      });
      toast.success("Item removed");
      if (onCartUpdate) onCartUpdate();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not remove item");
    } finally {
      setLoading(prev => ({ ...prev, delete: false }));
    }
  };

  return (
    <div className="flex items-center gap-4 p-4 border border-gray-200 rounded-xl bg-white mb-3 hover:shadow-md transition-shadow">
      {/* Product Image */}
      <img 
        src={product.image || "https://placehold.co/80x80"}
        alt={product.name}
        className="w-18 h-18 object-cover rounded-lg flex-shrink-0"
        style={{ width: "72px", height: "72px" }}
      />
      
      {/* Product Info */}
      <div className="flex-1 min-w-0">
        <p className="font-medium text-sm truncate">{product.name}</p>
        <p className="text-gray-500 text-sm">Rs. {product.price}</p>
      </div>
      
      {/* Quantity Controls */}
      <div className="flex items-center gap-2">
        <button 
          onClick={handleDecrease}
          disabled={loading.decrease}
          className="w-7 h-7 rounded-md border border-gray-300 flex items-center justify-center hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {loading.decrease ? "..." : "−"}
        </button>
        <span className="font-medium min-w-[20px] text-center">
          {item.quantity}
        </span>
        <button 
          onClick={handleIncrease}
          disabled={loading.increase}
          className="w-7 h-7 rounded-md border border-gray-300 flex items-center justify-center hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {loading.increase ? "..." : "+"}
        </button>
      </div>
      
      {/* Subtotal */}
      <p className="font-semibold min-w-[80px] text-right">
        Rs. {product.price * item.quantity}
      </p>
      
      {/* Delete Button */}
      <button 
        onClick={handleDelete}
        disabled={loading.delete}
        className="text-red-500 hover:text-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-xl leading-none"
      >
        {loading.delete ? "..." : "×"}
      </button>
    </div>
  );
}