import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";

export default function CartBadge() {
  const { totalQuantity, items } = useCart();

  // Don't show badge if no items
  if (totalQuantity === 0) return null;

  return (
    <Link to="/cart" className="relative inline-flex items-center p-2 hover:bg-gray-100 rounded-full transition-colors">
      <svg 
        className="w-6 h-6 text-gray-700" 
        fill="none" 
        stroke="currentColor" 
        viewBox="0 0 24 24"
      >
        <path 
          strokeLinecap="round" 
          strokeLinejoin="round" 
          strokeWidth="2" 
          d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" 
        />
      </svg>
      
      {/* Badge with count */}
      <span className="absolute -top-1 -right-1 bg-primary-600 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
        {totalQuantity > 99 ? '99+' : totalQuantity}
      </span>
    </Link>
  );
}