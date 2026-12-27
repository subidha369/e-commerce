
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import toast from "react-hot-toast";

export default function Cart() {
  const navigate = useNavigate();
  const [selectedItems, setSelectedItems] = useState([]);

  const {
    items,
    totalQuantity,
    loading,
    fetchCart,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCart();

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  // Get product ID consistently
  const getProductId = (item) =>
    String(item.productId?._id || item.productId);

  // Remove selections for products no longer in cart
  useEffect(() => {
    const currentIds = items.map(getProductId);

    setSelectedItems((previous) =>
      previous.filter((id) => currentIds.includes(id))
    );
  }, [items]);

  // Select or deselect one product
  const handleSelectItem = (productId) => {
    setSelectedItems((previous) =>
      previous.includes(productId)
        ? previous.filter((id) => id !== productId)
        : [...previous, productId]
    );
  };

  // Check whether all products are selected
  const allSelected =
    items.length > 0 &&
    items.every((item) =>
      selectedItems.includes(getProductId(item))
    );

  // Select or deselect all products
  const handleSelectAll = () => {
    if (allSelected) {
      setSelectedItems([]);
    } else {
      setSelectedItems(items.map(getProductId));
    }
  };

  // Calculate selected products and totals
  const selectedProducts = items.filter((item) =>
    selectedItems.includes(getProductId(item))
  );

  const selectedQuantity = selectedProducts.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  const selectedTotal = selectedProducts.reduce(
    (sum, item) =>
      sum + Number(item.price || 0) * item.quantity,
    0
  );

  // Update quantity
  const handleUpdateQuantity = async (productId, newQuantity) => {
    if (newQuantity < 1) {
      await removeFromCart(productId);
      return;
    }

    await updateQuantity(productId, newQuantity);
  };

  // Remove product
  const handleRemoveItem = async (productId) => {
    await removeFromCart(productId);
  };

  // Clear entire cart
  const handleClearCart = async () => {
    if (!window.confirm("Are you sure you want to clear your cart?")) {
      return;
    }

    await clearCart();
    setSelectedItems([]);
  };

  // Proceed with selected products only
  const handleCheckout = () => {
    if (selectedItems.length === 0) {
      toast.error("Please select at least one product to checkout.");
      return;
    }

    navigate("/checkout", {
      state: {
        selectedProductIds: selectedItems,
      },
    });
  };

  if (loading && items.length === 0) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-14 w-14 border-4 border-red-200 border-t-red-600 mx-auto mb-4"></div>
          <p className="text-gray-500 font-medium">Loading cart...</p>
        </div>
      </div>
    );
  }

  if (!items || items.length === 0) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <div className="text-8xl mb-6">🛒</div>

          <h2 className="text-3xl font-bold text-gray-900 mb-3">
            Your Cart is Empty
          </h2>

          <p className="text-gray-500 mb-8 text-lg">
            Looks like you haven't added any items yet. Start shopping now!
          </p>

          <Link
            to="/products"
            className="inline-block px-8 py-4 bg-primary-600 text-white rounded-xl font-bold hover:bg-primary-700 transition shadow-lg shadow-primary-600/20"
          >
            Start Shopping →
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Your Cart
            </h1>

            <p className="text-gray-500 mt-1">
              {totalQuantity} items in your cart
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleClearCart}
              disabled={loading}
              className="px-4 py-2 text-sm font-medium text-red-600 hover:text-red-700 hover:bg-red-50 rounded-xl transition disabled:opacity-50"
            >
              Clear Cart
            </button>

            <Link
              to="/products"
              className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-xl transition"
            >
              Continue Shopping →
            </Link>
          </div>
        </div>

        {/* Select All */}
        <div className="bg-white rounded-xl border border-gray-100 p-4 mb-4">
          <label className="flex items-center gap-3 font-semibold text-gray-700 cursor-pointer">
            <input
              type="checkbox"
              checked={allSelected}
              onChange={handleSelectAll}
              className="w-5 h-5 accent-primary-600 cursor-pointer"
            />

            Select All Products

            <span className="text-sm text-gray-400 font-normal">
              ({items.length} products)
            </span>
          </label>
        </div>

        {/* Cart Items */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="divide-y divide-gray-100">

            {items.map((item) => {
              const productId = getProductId(item);
              const price = Number(item.price || 0);
              const subtotal = price * item.quantity;
              const isSelected = selectedItems.includes(productId);

              return (
                <div
                  key={item._id || productId}
                  className={`p-6 transition-colors ${
                    isSelected
                      ? "bg-primary-50/30"
                      : "hover:bg-gray-50/50"
                  }`}
                >
                  <div className="flex flex-col sm:flex-row gap-6">

                    {/* Selection Checkbox */}
                    <div className="flex items-start pt-2">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => handleSelectItem(productId)}
                        className="w-5 h-5 accent-primary-600 cursor-pointer"
                        aria-label={`Select ${item.name}`}
                      />
                    </div>

                    {/* Product Image */}
                    <div className="sm:w-32 h-32 flex-shrink-0 bg-gray-100 rounded-xl overflow-hidden">
                      <img
                        src={
                          item.image ||
                          "https://placehold.co/400x300/fafafa/cccccc?text=No+Image"
                        }
                        alt={item.name || "Product"}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    {/* Product Details */}
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">

                        <div className="flex-1 min-w-0">
                          <h3 className="font-bold text-gray-900 text-lg">
                            {item.name || "Unknown Product"}
                          </h3>

                          <p className="text-sm font-semibold text-gray-900 mt-2">
                            रू {price.toLocaleString("en-NP")}
                          </p>
                        </div>

                        {/* Quantity and Remove */}
                        <div className="flex flex-col items-end gap-3">
                          <div className="flex items-center gap-2">

                            <div className="flex items-center gap-1 bg-gray-100 rounded-xl p-1">
                              <button
                                onClick={() =>
                                  handleUpdateQuantity(
                                    productId,
                                    item.quantity - 1
                                  )
                                }
                                disabled={item.quantity <= 1 || loading}
                                className="w-8 h-8 flex items-center justify-center rounded-lg bg-white hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition text-lg font-bold text-gray-700"
                              >
                                −
                              </button>

                              <span className="w-10 text-center font-semibold text-gray-900">
                                {item.quantity}
                              </span>

                              <button
                                onClick={() =>
                                  handleUpdateQuantity(
                                    productId,
                                    item.quantity + 1
                                  )
                                }
                                disabled={loading}
                                className="w-8 h-8 flex items-center justify-center rounded-lg bg-white hover:bg-gray-200 disabled:opacity-50 transition text-lg font-bold text-gray-700"
                              >
                                +
                              </button>
                            </div>

                            <button
                              onClick={() => handleRemoveItem(productId)}
                              disabled={loading}
                              className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition disabled:opacity-50"
                              aria-label="Remove item"
                            >
                              Remove
                            </button>
                          </div>

                          {/* Subtotal */}
                          <div className="text-right">
                            <p className="text-sm text-gray-500">
                              Subtotal
                            </p>

                            <p className="font-bold text-gray-900 text-lg">
                              रू {subtotal.toLocaleString("en-NP")}
                            </p>
                          </div>
                        </div>

                      </div>
                    </div>
                  </div>
                </div>
              );
            })}

          </div>
        </div>

        {/* Selected Cart Summary */}
        <div className="mt-8 bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-5">

            <div>
              <p className="text-sm text-gray-500">
                Selected Products
              </p>

              <p className="text-2xl font-bold text-gray-900">
                {selectedQuantity}
              </p>
            </div>

            <div className="text-right">
              <p className="text-sm text-gray-500">
                Selected Total
              </p>

              <p className="text-3xl font-bold text-primary-600">
                रू {selectedTotal.toLocaleString("en-NP")}
              </p>
            </div>

            <button
              onClick={handleCheckout}
              disabled={selectedItems.length === 0 || loading}
              className="w-full sm:w-auto px-8 py-4 bg-primary-600 hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-xl transition shadow-lg shadow-primary-600/20"
            >
              Proceed to Checkout →
            </button>

          </div>
        </div>

      </div>
    </div>
  );
}
