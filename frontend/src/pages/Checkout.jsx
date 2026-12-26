
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import { useCart } from "../context/CartContext";

export default function Checkout() {
  const navigate = useNavigate();

  const {
    items,
    totalQuantity,
    totalPrice,
    loading: cartLoading
  } = useCart();

  const [processing, setProcessing] = useState(false);
  const [processingGateway, setProcessingGateway] = useState("");

  // ======================================
  // KHALTI PAYMENT
  // ======================================

  const handlePayWithKhalti = async () => {
    if (!items || items.length === 0) {
      toast.error("Your cart is empty");
      return;
    }

    setProcessing(true);
    setProcessingGateway("khalti");

    try {
      const response = await axios.get("/payment/getpayment", {
        withCredentials: true
      });

      const paymentUrl = response.data?.data?.payment_url;

      if (response.data?.success && paymentUrl) {
        window.location.href = paymentUrl;
      } else {
        toast.error(
          response.data?.message || "Could not start Khalti payment"
        );
        setProcessing(false);
        setProcessingGateway("");
      }
    } catch (error) {
      console.error("Khalti checkout error:", error);

      toast.error(
        error.response?.data?.message || "Khalti payment initiation failed"
      );

      setProcessing(false);
      setProcessingGateway("");
    }
  };

  // ======================================
  // ESEWA PAYMENT
  // ======================================

  const handlePayWithEsewa = async () => {
    if (!items || items.length === 0) {
      toast.error("Your cart is empty");
      return;
    }

    setProcessing(true);
    setProcessingGateway("esewa");

    try {
      const response = await axios.get("/payment/esewa/initiate", {
        withCredentials: true
      });

      const { success, formUrl, formData } = response.data || {};

      if (!success || !formUrl || !formData) {
        toast.error(
          response.data?.message || "Could not start eSewa payment"
        );

        setProcessing(false);
        setProcessingGateway("");
        return;
      }

      // Create an HTML form and submit it to eSewa.
      const form = document.createElement("form");

      form.method = "POST";
      form.action = formUrl;

      Object.entries(formData).forEach(([key, value]) => {
        const input = document.createElement("input");

        input.type = "hidden";
        input.name = key;
        input.value = String(value);

        form.appendChild(input);
      });

      document.body.appendChild(form);
      form.submit();

    } catch (error) {
      console.error("eSewa checkout error:", error);

      toast.error(
        error.response?.data?.message || "eSewa payment initiation failed"
      );

      setProcessing(false);
      setProcessingGateway("");
    }
  };

  // ======================================
  // LOADING
  // ======================================

  if (cartLoading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-14 w-14 border-4 border-red-200 border-t-red-600"></div>
      </div>
    );
  }

  // ======================================
  // EMPTY CART
  // ======================================

  if (!items || items.length === 0) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <h2 className="text-2xl font-bold text-gray-900 mb-3">
            Your Cart is Empty
          </h2>

          <p className="text-gray-500 mb-6">
            Add items before checking out.
          </p>

          <button
            onClick={() => navigate("/products")}
            className="px-6 py-3 bg-primary-600 text-white rounded-xl font-bold hover:bg-primary-700 transition"
          >
            Browse Products
          </button>
        </div>
      </div>
    );
  }

  // ======================================
  // CHECKOUT PAGE
  // ======================================

  return (
    <div className="min-h-screen bg-gray-50 py-10">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">

        <h1 className="text-3xl font-bold text-gray-900 mb-8">
          Checkout
        </h1>

        {/* Order Summary */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">

          <h2 className="font-bold text-gray-900 mb-4">
            Order Summary
          </h2>

          <div className="divide-y divide-gray-100">
            {items.map((item) => (
              <div
                key={item._id}
                className="flex items-center justify-between py-3"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={
                      item.image ||
                      "https://placehold.co/60x60/fafafa/cccccc?text=No+Image"
                    }
                    alt={item.name}
                    className="w-14 h-14 object-cover rounded-lg"
                  />

                  <div>
                    <p className="font-semibold text-gray-900">
                      {item.name}
                    </p>

                    <p className="text-sm text-gray-500">
                      Qty: {item.quantity}
                    </p>
                  </div>
                </div>

                <p className="font-semibold text-gray-900">
                  रू{" "}
                  {(
                    (item.price || 0) * (item.quantity || 0)
                  ).toLocaleString("en-IN")}
                </p>
              </div>
            ))}
          </div>

          <div className="flex justify-between items-center pt-4 mt-4 border-t border-gray-100">
            <span className="text-gray-600">
              Total ({totalQuantity} items)
            </span>

            <span className="text-2xl font-bold text-primary-600">
              रू {totalPrice?.toLocaleString("en-IN") || 0}
            </span>
          </div>
        </div>

        {/* Payment Options */}
        <div className="space-y-4">

          <h2 className="text-lg font-bold text-gray-900">
            Select Payment Method
          </h2>

          {/* Khalti Button */}
          <button
            onClick={handlePayWithKhalti}
            disabled={processing}
            className="w-full py-4 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-xl transition shadow-lg shadow-primary-600/20 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {processingGateway === "khalti"
              ? "Redirecting to Khalti..."
              : "Pay with Khalti →"}
          </button>

          {/* eSewa Button */}
          <button
            onClick={handlePayWithEsewa}
            disabled={processing}
            className="w-full py-4 bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl transition shadow-lg shadow-green-600/20 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {processingGateway === "esewa"
              ? "Redirecting to eSewa..."
              : "Pay with eSewa →"}
          </button>

          <p className="text-center text-xs text-gray-500">
            Choose either Khalti or eSewa to complete your payment.
          </p>

        </div>
      </div>
    </div>
  );
}
