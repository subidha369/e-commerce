
import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import axios from "axios";
import { useCart } from "../context/CartContext";

export default function PaymentSuccess() {
  const [searchParams] = useSearchParams();
  const { fetchCart } = useCart();

  const [status, setStatus] = useState("verifying");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const gateway = searchParams.get("gateway");
    const pidx = searchParams.get("pidx");
    const esewaData = searchParams.get("data");
    const failed = searchParams.get("failed");

    // ======================================
    // ESEWA FAILURE
    // ======================================

    if (gateway === "esewa" && failed === "1") {
      setStatus("failed");
      setMessage(
        "Your eSewa payment was cancelled or could not be completed."
      );
      return;
    }

    // ======================================
    // VERIFY PAYMENT
    // ======================================

    const verify = async () => {
      try {
        let response;

        // eSewa verification
        if (gateway === "esewa") {
          if (!esewaData) {
            setStatus("failed");
            setMessage(
              "Missing eSewa payment information. If you were charged, please contact support."
            );
            return;
          }

          response = await axios.post(
            "/payment/esewa/verify",
            { data: esewaData },
            { withCredentials: true }
          );
        }

        // Khalti verification
        else {
          if (!pidx) {
            setStatus("failed");
            setMessage(
              "Missing payment reference. If you were charged, please contact support."
            );
            return;
          }

          response = await axios.post(
            "/payment/verifypayment",
            { pidx },
            { withCredentials: true }
          );
        }

        if (response.data?.success) {
          setStatus("success");
          setMessage("Your payment was successful!");

          // Refresh cart after successful server-side verification.
          await fetchCart(true);
        } else {
          setStatus("failed");
          setMessage(
            response.data?.message ||
            "Payment could not be verified."
          );
        }

      } catch (error) {
        console.error("Payment verification error:", error);

        setStatus("failed");
        setMessage(
          error.response?.data?.message ||
          "Something went wrong verifying your payment."
        );
      }
    };

    verify();

  }, [searchParams, fetchCart]);

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="text-center max-w-md">

        {/* Verifying */}
        {status === "verifying" && (
          <>
            <div className="animate-spin rounded-full h-14 w-14 border-4 border-red-200 border-t-red-600 mx-auto mb-6"></div>

            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Verifying Payment...
            </h2>

            <p className="text-gray-500">
              Please wait, don't close this page.
            </p>
          </>
        )}

        {/* Success */}
        {status === "success" && (
          <>
            <div className="text-7xl mb-6">✅</div>

            <h2 className="text-3xl font-bold text-gray-900 mb-3">
              Payment Successful
            </h2>

            <p className="text-gray-500 mb-8">
              {message}
            </p>

            <Link
              to="/products"
              className="inline-block px-8 py-4 bg-primary-600 text-white rounded-xl font-bold hover:bg-primary-700 transition"
            >
              Continue Shopping →
            </Link>
          </>
        )}

        {/* Failed */}
        {status === "failed" && (
          <>
            <div className="text-7xl mb-6">❌</div>

            <h2 className="text-3xl font-bold text-gray-900 mb-3">
              Payment Failed
            </h2>

            <p className="text-gray-500 mb-8">
              {message}
            </p>

            <Link
              to="/cart"
              className="inline-block px-8 py-4 bg-primary-600 text-white rounded-xl font-bold hover:bg-primary-700 transition"
            >
              Back to Cart
            </Link>
          </>
        )}

      </div>
    </div>
  );
}
