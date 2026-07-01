import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import { useCart } from "../context/CartContext";

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { 
    user, 
    isInCart, 
    addToCart, 
    fetchCart,
    loading: cartLoading 
  } = useCart();
  
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [addingToCart, setAddingToCart] = useState(false);

  useEffect(() => {
    fetchProduct();
  }, [id]);

  // Check if product is in cart whenever user or product changes
  const inCart = isInCart(id);

  const fetchProduct = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`/products/${id}`);
      
      if (res.data.success) {
        setProduct(res.data.product);
      } else {
        setProduct(null);
      }
    } catch (err) {
      console.error("Failed to fetch product:", err);
      setProduct(null);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async () => {
    if (!user) {
      navigate("/login");
      return;
    }

    setAddingToCart(true);
    try {
      const result = await addToCart(id);
      if (result.success) {
        toast.success("Added to cart!");
        await fetchCart(); // Refresh cart to update badge
      }
    } catch (err) {
      toast.error(err || "Failed to add to cart");
    } finally {
      setAddingToCart(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-white">
        <div className="animate-spin rounded-full h-16 w-16 border-4 border-gray-200 border-t-primary-600"></div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="text-center py-20 min-h-screen bg-white flex items-center justify-center">
        <div>
          <span className="text-8xl block mb-6">🔍</span>
          <h2 className="text-3xl font-bold text-gray-900 mb-3">Product Not Found</h2>
          <p className="text-gray-500 text-lg mb-8">This product doesn't exist or has been removed.</p>
          <Link to="/products" className="px-8 py-4 bg-primary-600 text-white rounded-xl font-bold hover:bg-primary-700 transition shadow-lg inline-block">
            ← Back to Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav className="flex items-center space-x-2 text-sm text-gray-500 mb-8">
          <Link to="/" className="hover:text-primary-600 transition font-medium">Home</Link>
          <span className="text-gray-300">/</span>
          <Link to="/products" className="hover:text-primary-600 transition font-medium">Products</Link>
          <span className="text-gray-300">/</span>
          <span className="text-gray-900 font-semibold truncate">{product.name}</span>
        </nav>

        <div className="bg-white rounded-3xl shadow-lg border border-gray-100 overflow-hidden">
          <div className="grid lg:grid-cols-2 gap-0">
            {/* Image Section */}
            <div className="relative bg-gray-50 flex items-center justify-center p-10 min-h-[450px] border-b lg:border-b-0 lg:border-r border-gray-100">
              <img
                src={product.image || "https://placehold.co/600x500/fafafa/cccccc?text=No+Image"}
                alt={product.name}
                className="max-w-full max-h-[500px] object-contain rounded-2xl"
              />
              {product.stock === 0 && (
                <div className="absolute top-6 left-6 bg-gray-900 text-white px-5 py-2.5 rounded-full text-sm font-bold shadow-lg">
                  Out of Stock
                </div>
              )}
              {product.stock > 0 && product.stock <= 5 && (
                <div className="absolute top-6 left-6 bg-amber-500 text-white px-5 py-2.5 rounded-full text-sm font-bold shadow-lg">
                  Only {product.stock} left
                </div>
              )}
            </div>

            {/* Details Section */}
            <div className="p-8 lg:p-12 flex flex-col justify-between">
              <div>
                {/* Category */}
                <span className="inline-block text-xs font-bold text-primary-600 bg-primary-50 px-4 py-2 rounded-full mb-5 uppercase tracking-wider">
                  {product.category || "Uncategorized"}
                </span>

                {/* Name */}
                <h1 className="text-3xl lg:text-4xl font-black text-gray-900 mb-5 leading-tight">
                  {product.name}
                </h1>

                {/* Price */}
                <div className="flex items-baseline gap-3 mb-6">
                  <span className="text-3xl font-black text-gray-900">
                    रू {product.price?.toLocaleString("en-IN")}
                  </span>
                  {product.price > 1000 && (
                    <span className="text-sm font-medium text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full">
                      Free Shipping
                    </span>
                  )}
                </div>

                {/* Description */}
                {product.description && (
                  <div className="mb-8">
                    <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-3">Description</h3>
                    <p className="text-gray-800 leading-relaxed text-base">
                      {product.description}
                    </p>
                  </div>
                )}

                {/* Stock Info */}
                <div className="flex items-center gap-3 mb-8">
                  <span className="text-sm font-bold text-gray-700">Availability:</span>
                  {product.stock > 0 ? (
                    <span className={`text-sm font-semibold px-4 py-1.5 rounded-full ${
                      product.stock > 10
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        : "bg-amber-50 text-amber-700 border border-amber-200"
                    }`}>
                      {product.stock > 10 ? 'In Stock' : `Only ${product.stock} left`}
                    </span>
                  ) : (
                    <span className="text-sm font-semibold px-4 py-1.5 rounded-full bg-red-50 text-red-700 border border-red-200">
                      Out of stock
                    </span>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 pt-8 border-t-2 border-gray-100">
                <button
                  onClick={handleAddToCart}
                  disabled={addingToCart || inCart || product.stock === 0 || cartLoading}
                  className={`flex-1 py-4 rounded-2xl font-bold text-lg transition-all duration-300 ${
                    inCart
                      ? "bg-emerald-50 text-emerald-700 border-2 border-emerald-300 cursor-default"
                      : product.stock === 0
                      ? "bg-gray-100 text-gray-400 cursor-not-allowed border-2 border-gray-200"
                      : "bg-primary-600 hover:bg-primary-700 text-white shadow-xl shadow-primary-600/20 hover:shadow-2xl hover:shadow-primary-600/30 active:scale-[0.98]"
                  }`}
                >
                  {addingToCart ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full"></span>
                      Adding...
                    </span>
                  ) : inCart ? (
                    <span className="flex items-center justify-center gap-2">✓ Already in Cart</span>
                  ) : product.stock === 0 ? (
                    "Sold Out"
                  ) : (
                    <span className="flex items-center justify-center gap-2">🛒 Add to Cart</span>
                  )}
                </button>

                <Link
                  to="/products"
                  className="flex-1 py-4 rounded-2xl font-semibold text-lg text-center border-2 border-gray-300 text-gray-700 hover:border-primary-400 hover:text-primary-600 transition-all duration-300"
                >
                  ← Continue Shopping
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}