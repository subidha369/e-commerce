
import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import { useCart } from "../context/CartContext";
import { getProductImageUrl } from "../utils/imageUrl";

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const {
    user,
    isInCart,
    addToCart,
    fetchCart,
    loading: cartLoading,
  } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [addingToCart, setAddingToCart] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);

        const res = await axios.get(`/products/${id}`);

        if (res.data.success) {
          setProduct(res.data.product);
        } else {
          setProduct(null);
        }
      } catch (error) {
        console.error("Failed to fetch product:", error);
        setProduct(null);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  const inCart = isInCart(id);
  const stock = Number(product?.stock) || 0;

  const handleAddToCart = async () => {
    if (!user) {
      navigate("/login");
      return;
    }

    if (stock <= 0 || inCart || addingToCart) return;

    setAddingToCart(true);

    try {
      const result = await addToCart(id);

      if (result?.success) {
        await fetchCart();
        toast.success("Added to cart");
      }
    } catch (error) {
      toast.error(error.message || "Failed to add to cart");
    } finally {
      setAddingToCart(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-[#BE1E2D]" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-white px-4">
        <div className="max-w-md text-center">
          <h2 className="mb-3 text-2xl font-bold text-gray-900">
            Product Not Found
          </h2>

          <p className="mb-7 text-sm leading-relaxed text-gray-500">
            This product doesn't exist or may have been removed.
          </p>

          <Link
            to="/products"
            className="inline-flex rounded-lg bg-black px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#BE1E2D]"
          >
            Back to Products
          </Link>
        </div>
      </div>
    );
  }

  const category =
    typeof product.category === "object"
      ? product.category?.name
      : product.category;

  return (
    <div className="min-h-screen bg-[#F8F8F8] py-8 sm:py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav className="mb-7 flex flex-wrap items-center gap-2 text-sm text-gray-500">
          <Link to="/" className="transition hover:text-[#BE1E2D]">
            Home
          </Link>

          <span className="text-gray-300">/</span>

          <Link to="/products" className="transition hover:text-[#BE1E2D]">
            Products
          </Link>

          <span className="text-gray-300">/</span>

          <span className="max-w-[200px] truncate font-medium text-gray-900">
            {product.name}
          </span>
        </nav>

        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
          <div className="grid lg:grid-cols-2">
            {/* Product Image */}
            <div className="relative flex min-h-[350px] items-center justify-center border-b border-gray-100 bg-gray-50 p-6 sm:min-h-[480px] sm:p-10 lg:border-b-0 lg:border-r">
              <img
                src={getProductImageUrl(product.image)}
                alt={product.name}
                onError={(e) => {
                  e.currentTarget.src =
                    "https://placehold.co/600x500/f7f7f7/999999?text=No+Image";
                }}
                className="max-h-[450px] max-w-full object-contain"
              />

              {stock <= 0 ? (
                <span className="absolute left-6 top-6 rounded-full bg-black px-4 py-2 text-xs font-semibold text-white">
                  OUT OF STOCK
                </span>
              ) : stock <= 5 ? (
                <span className="absolute left-6 top-6 rounded-full border border-gray-200 bg-white px-4 py-2 text-xs font-semibold text-gray-800">
                  ONLY {stock} LEFT
                </span>
              ) : null}
            </div>

            {/* Product Details */}
            <div className="flex flex-col justify-between p-6 sm:p-9 lg:p-12">
              <div>
                <span className="mb-5 inline-block rounded-full bg-[#BE1E2D]/10 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#BE1E2D]">
                  {category || "Uncategorized"}
                </span>

                <h1 className="mb-5 text-2xl font-bold leading-tight text-gray-900 sm:text-3xl">
                  {product.name}
                </h1>

                <div className="mb-7">
                  <span className="text-3xl font-bold text-gray-900">
                    रू {product.price?.toLocaleString("en-IN")}
                  </span>

                  {product.price > 1000 && (
                    <p className="mt-2 text-xs font-medium text-gray-500">
                      Free Shipping
                    </p>
                  )}
                </div>

                {product.description && (
                  <div className="mb-8">
                    <h3 className="mb-3 text-xs font-bold uppercase tracking-widest text-gray-900">
                      Product Description
                    </h3>

                    <p className="whitespace-pre-line text-sm leading-7 text-gray-600">
                      {product.description}
                    </p>
                  </div>
                )}

                {/* Availability */}
                <div className="mb-8 flex flex-wrap items-center gap-3">
                  <span className="text-sm font-semibold text-gray-700">
                    Availability:
                  </span>

                  {stock > 10 ? (
                    <span className="rounded-full border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs font-semibold text-gray-700">
                      In Stock
                    </span>
                  ) : stock > 0 ? (
                    <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700">
                      Only {stock} left
                    </span>
                  ) : (
                    <span className="rounded-full border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700">
                      Out of Stock
                    </span>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col gap-3 border-t border-gray-100 pt-7 sm:flex-row">
                <button
                  onClick={handleAddToCart}
                  disabled={
                    addingToCart ||
                    inCart ||
                    stock <= 0 ||
                    cartLoading
                  }
                  className={`flex-1 rounded-lg px-6 py-4 text-sm font-semibold transition-all active:scale-[0.98] ${
                    inCart
                      ? "cursor-not-allowed border border-gray-200 bg-gray-50 text-gray-500"
                      : stock <= 0
                      ? "cursor-not-allowed bg-gray-100 text-gray-400"
                      : "bg-black text-white hover:bg-[#BE1E2D]"
                  }`}
                >
                  {addingToCart
                    ? "ADDING..."
                    : inCart
                    ? "ALREADY IN CART"
                    : stock <= 0
                    ? "SOLD OUT"
                    : "ADD TO CART"}
                </button>

                <Link
                  to="/products"
                  className="flex-1 rounded-lg border border-gray-300 px-6 py-4 text-center text-sm font-semibold text-gray-700 transition hover:border-[#BE1E2D] hover:text-[#BE1E2D]"
                >
                  CONTINUE SHOPPING
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
