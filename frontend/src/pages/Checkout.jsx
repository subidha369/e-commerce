
import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import {
  ArrowLeft,
  MapPin,
  Package,
  CreditCard,
  Wallet,
  Banknote,
  ShieldCheck,
  Truck,
  CheckCircle2,
} from "lucide-react";
import { useCart } from "../context/CartContext";

const formatPrice = (amount) =>
  `रू ${Number(amount || 0).toLocaleString("en-NP", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const getProductId = (item) =>
  String(item.productId?._id || item.productId);

export default function Checkout() {
  const location = useLocation();
  const navigate = useNavigate();

  const { items, loading: cartLoading, fetchCart } = useCart();

  const selectedProductIds = location.state?.selectedProductIds || [];

  const selectedItems = useMemo(() => {
    const selectedIds = new Set(selectedProductIds.map(String));

    return items.filter((item) =>
      selectedIds.has(getProductId(item))
    );
  }, [items, selectedProductIds]);

  const subtotal = selectedItems.reduce(
    (sum, item) =>
      sum + Number(item.price || 0) * Number(item.quantity || 0),
    0
  );

  const [paymentMethod, setPaymentMethod] = useState("khalti");
  const [processing, setProcessing] = useState(false);
  const [placedOrder, setPlacedOrder] = useState(null);

  const [profileLoading, setProfileLoading] = useState(true);
  const [saveToProfile, setSaveToProfile] = useState(false);

  const [deliveryInfo, setDeliveryInfo] = useState({
    name: "",
    email: "",
    phone: "",
    city: "",
    address: "",
    instructions: "",
  });

  // Fetch saved customer profile and automatically fill checkout details
  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        const response = await axios.get("/auth/me");
        const user = response.data.user;

        setDeliveryInfo((previous) => ({
          ...previous,
          name: user.name || "",
          email: user.email || "",
          phone: user.contactNumber || "",
          address: user.deliveryAddress || "",
        }));
      } catch (error) {
        console.error("Checkout profile loading error:", error);

        toast.error(
          error.response?.data?.message ||
            "Unable to load saved profile details."
        );
      } finally {
        setProfileLoading(false);
      }
    };

    fetchUserProfile();
  }, []);

  const handleDeliveryChange = (event) => {
    const { name, value } = event.target;

    setDeliveryInfo((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleCheckout = async (event) => {
    event.preventDefault();

    if (selectedItems.length === 0) {
      toast.error("Please select products from your cart first.");
      navigate("/cart");
      return;
    }

    if (
      !deliveryInfo.name.trim() ||
      !deliveryInfo.phone.trim() ||
      !deliveryInfo.city.trim() ||
      !deliveryInfo.address.trim()
    ) {
      toast.error("Please complete all required delivery details.");
      return;
    }

    const payload = {
      selectedProductIds: selectedItems.map(getProductId),
      deliveryInfo: {
        name: deliveryInfo.name.trim(),
        phone: deliveryInfo.phone.trim(),
        city: deliveryInfo.city.trim(),
        address: deliveryInfo.address.trim(),
        instructions: deliveryInfo.instructions.trim(),
      },
    };

    setProcessing(true);

    try {
      // Optionally save edited details to the customer's profile
      if (saveToProfile) {
        await axios.put(
          "/auth/profile",
          {
            name: deliveryInfo.name.trim(),
            contactNumber: deliveryInfo.phone.trim(),
            deliveryAddress: deliveryInfo.address.trim(),
          },
          { withCredentials: true }
        );
      }

      // Cash on Delivery
      if (paymentMethod === "cod") {
        const response = await axios.post(
          "/payment/cod",
          payload,
          { withCredentials: true }
        );

        if (!response.data?.success) {
          throw new Error(
            response.data?.message || "Could not place your order."
          );
        }

        await fetchCart(true);

        setPlacedOrder(response.data.order);
        toast.success("Your order has been placed successfully.");
        return;
      }

      // Khalti
      if (paymentMethod === "khalti") {
        const response = await axios.post(
          "/payment/getpayment",
          payload,
          { withCredentials: true }
        );

        const paymentUrl = response.data?.data?.payment_url;

        if (!paymentUrl) {
          throw new Error("Khalti payment link was not received.");
        }

        window.location.href = paymentUrl;
        return;
      }

      // eSewa
      if (paymentMethod === "esewa") {
        const response = await axios.post(
          "/payment/esewa/initiate",
          payload,
          { withCredentials: true }
        );

        if (
          !response.data?.success ||
          !response.data?.formUrl ||
          !response.data?.formData
        ) {
          throw new Error(
            response.data?.message || "Could not start eSewa payment."
          );
        }

        const form = document.createElement("form");
        form.method = "POST";
        form.action = response.data.formUrl;

        Object.entries(response.data.formData).forEach(
          ([key, value]) => {
            const input = document.createElement("input");
            input.type = "hidden";
            input.name = key;
            input.value = String(value);
            form.appendChild(input);
          }
        );

        document.body.appendChild(form);
        form.submit();
      }
    } catch (error) {
      console.error("Checkout error:", error);

      toast.error(
        error.response?.data?.message ||
          error.message ||
          "Something went wrong during checkout."
      );
    } finally {
      setProcessing(false);
    }
  };

  if (placedOrder) {
    return (
      <div className="min-h-[75vh] bg-gray-50 px-4 py-12">
        <div className="mx-auto max-w-xl rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-green-50">
            <CheckCircle2 className="h-9 w-9 text-green-600" />
          </div>

          <h1 className="text-2xl font-bold text-gray-900">
            Order placed successfully!
          </h1>

          <p className="mt-3 text-gray-600">
            Your Cash on Delivery order has been received. You can pay when
            your order is delivered.
          </p>

          <div className="my-6 rounded-xl bg-gray-50 p-4 text-left">
            <p className="text-sm text-gray-500">Order reference</p>
            <p className="mt-1 break-all font-semibold text-gray-900">
              {placedOrder._id}
            </p>

            <div className="mt-4 flex justify-between gap-4 text-sm">
              <span className="text-gray-500">Payment method</span>
              <span className="font-medium text-gray-900">
                Cash on Delivery
              </span>
            </div>

            <div className="mt-3 flex justify-between gap-4 text-sm">
              <span className="text-gray-500">Payment status</span>
              <span className="font-semibold text-amber-600">
                Pending
              </span>
            </div>

            <div className="mt-3 flex justify-between gap-4 text-sm">
              <span className="text-gray-500">Order total</span>
              <span className="font-bold text-gray-900">
                {formatPrice(placedOrder.totalAmount)}
              </span>
            </div>
          </div>

          <Link
            to="/products"
            className="inline-flex items-center justify-center rounded-xl bg-[#BE1E2D] px-6 py-3 font-semibold text-white transition hover:bg-[#a71927]"
          >
            Continue shopping
          </Link>
        </div>
      </div>
    );
  }

  if (cartLoading || profileLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-[#BE1E2D]" />
          <p className="mt-4 text-sm text-gray-500">
            Loading your checkout...
          </p>
        </div>
      </div>
    );
  }

  if (selectedItems.length === 0) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
        <Package className="mb-4 h-12 w-12 text-gray-400" />

        <h2 className="text-xl font-bold text-gray-900">
          No products selected
        </h2>

        <p className="mt-2 max-w-sm text-gray-500">
          Return to your cart and select the products you want to purchase.
        </p>

        <Link
          to="/cart"
          className="mt-6 rounded-xl bg-[#BE1E2D] px-6 py-3 font-semibold text-white hover:bg-[#a71927]"
        >
          Return to cart
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <Link
          to="/cart"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-600 transition hover:text-[#BE1E2D]"
        >
          <ArrowLeft size={17} />
          Back to cart
        </Link>

        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-wider text-[#BE1E2D]">
            GadgetHub checkout
          </p>

          <h1 className="mt-2 text-3xl font-bold text-gray-900">
            Complete your order
          </h1>

          <p className="mt-2 text-gray-500">
            Confirm your delivery details and choose your payment method.
          </p>
        </div>

        <form onSubmit={handleCheckout}>
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_390px]">
            <div className="space-y-6">
              {/* Delivery details */}
              <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
                <div className="mb-6 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-[#BE1E2D]">
                    <MapPin size={20} />
                  </div>

                  <div>
                    <h2 className="font-bold text-gray-900">
                      Delivery information
                    </h2>
                    <p className="text-sm text-gray-500">
                      Your saved profile details are filled in automatically.
                    </p>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                      Full name *
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={deliveryInfo.name}
                      onChange={handleDeliveryChange}
                      required
                      maxLength={100}
                      autoComplete="name"
                      placeholder="Enter your full name"
                      className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-[#BE1E2D] focus:ring-2 focus:ring-red-100"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                      Email address
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={deliveryInfo.email}
                      readOnly
                      disabled
                      placeholder="Your registered email"
                      className="w-full cursor-not-allowed rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-500 outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                      Phone number *
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      value={deliveryInfo.phone}
                      onChange={handleDeliveryChange}
                      required
                      maxLength={20}
                      autoComplete="tel"
                      placeholder="98XXXXXXXX"
                      className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-[#BE1E2D] focus:ring-2 focus:ring-red-100"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                      City / Area *
                    </label>
                    <input
                      type="text"
                      name="city"
                      value={deliveryInfo.city}
                      onChange={handleDeliveryChange}
                      required
                      maxLength={100}
                      autoComplete="address-level2"
                      placeholder="e.g. Butwal"
                      className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-[#BE1E2D] focus:ring-2 focus:ring-red-100"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                      Full delivery address *
                    </label>
                    <textarea
                      name="address"
                      value={deliveryInfo.address}
                      onChange={handleDeliveryChange}
                      required
                      maxLength={500}
                      rows={3}
                      autoComplete="street-address"
                      placeholder="House number, street, landmark..."
                      className="w-full resize-y rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-[#BE1E2D] focus:ring-2 focus:ring-red-100"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                      Delivery instructions (optional)
                    </label>
                    <textarea
                      name="instructions"
                      value={deliveryInfo.instructions}
                      onChange={handleDeliveryChange}
                      maxLength={300}
                      rows={2}
                      placeholder="Any additional delivery instructions..."
                      className="w-full resize-y rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-[#BE1E2D] focus:ring-2 focus:ring-red-100"
                    />
                  </div>
                </div>

                <div className="mt-5 rounded-xl border border-gray-200 bg-gray-50 p-4">
                  <label className="flex cursor-pointer items-start gap-3">
                    <input
                      type="checkbox"
                      checked={saveToProfile}
                      onChange={(event) =>
                        setSaveToProfile(event.target.checked)
                      }
                      className="mt-1 h-4 w-4 accent-[#BE1E2D]"
                    />

                    <span>
                      <span className="block text-sm font-semibold text-gray-800">
                        Save these details to My Profile
                      </span>
                      <span className="mt-1 block text-xs leading-5 text-gray-500">
                        Update your saved name, contact number and delivery
                        address for your next purchase. Your email address
                        cannot be changed.
                      </span>
                    </span>
                  </label>
                </div>
              </section>

              {/* Payment method */}
              <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
                <div className="mb-5 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-[#BE1E2D]">
                    <CreditCard size={20} />
                  </div>

                  <div>
                    <h2 className="font-bold text-gray-900">
                      Payment method
                    </h2>
                    <p className="text-sm text-gray-500">
                      Choose how you want to pay.
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  <label
                    className={`flex cursor-pointer items-center gap-4 rounded-xl border p-4 transition ${
                      paymentMethod === "khalti"
                        ? "border-[#BE1E2D] bg-red-50/50"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="khalti"
                      checked={paymentMethod === "khalti"}
                      onChange={(event) =>
                        setPaymentMethod(event.target.value)
                      }
                      className="h-4 w-4 accent-[#BE1E2D]"
                    />

                    <Wallet className="h-6 w-6 text-[#5C2D91]" />

                    <div className="flex-1">
                      <p className="font-semibold text-gray-900">Khalti</p>
                      <p className="text-sm text-gray-500">
                        Pay securely using Khalti.
                      </p>
                    </div>
                  </label>

                  <label
                    className={`flex cursor-pointer items-center gap-4 rounded-xl border p-4 transition ${
                      paymentMethod === "esewa"
                        ? "border-[#BE1E2D] bg-red-50/50"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="esewa"
                      checked={paymentMethod === "esewa"}
                      onChange={(event) =>
                        setPaymentMethod(event.target.value)
                      }
                      className="h-4 w-4 accent-[#BE1E2D]"
                    />

                    <Wallet className="h-6 w-6 text-green-600" />

                    <div className="flex-1">
                      <p className="font-semibold text-gray-900">eSewa</p>
                      <p className="text-sm text-gray-500">
                        Pay securely using eSewa.
                      </p>
                    </div>
                  </label>

                  <label
                    className={`flex cursor-pointer items-center gap-4 rounded-xl border p-4 transition ${
                      paymentMethod === "cod"
                        ? "border-[#BE1E2D] bg-red-50/50"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="cod"
                      checked={paymentMethod === "cod"}
                      onChange={(event) =>
                        setPaymentMethod(event.target.value)
                      }
                      className="h-4 w-4 accent-[#BE1E2D]"
                    />

                    <Banknote className="h-6 w-6 text-green-700" />

                    <div className="flex-1">
                      <p className="font-semibold text-gray-900">
                        Cash on Delivery
                      </p>
                      <p className="text-sm text-gray-500">
                        Pay when your order arrives.
                      </p>
                    </div>
                  </label>
                </div>
              </section>
            </div>

            {/* Order summary */}
            <aside className="h-fit rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6 lg:sticky lg:top-6">
              <h2 className="text-lg font-bold text-gray-900">
                Order summary
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                {selectedItems.length} selected product(s)
              </p>

              <div className="my-5 max-h-72 space-y-4 overflow-y-auto">
                {selectedItems.map((item) => (
                  <div
                    key={getProductId(item)}
                    className="flex gap-3"
                  >
                    <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-xl bg-gray-100">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-contain"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 text-sm font-semibold text-gray-900">
                        {item.name}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        Quantity: {item.quantity}
                      </p>
                      <p className="mt-1 text-sm font-semibold text-gray-900">
                        {formatPrice(
                          Number(item.price) * Number(item.quantity)
                        )}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-3 border-t border-gray-200 pt-4 text-sm">
                <div className="flex justify-between gap-3 text-gray-600">
                  <span>Subtotal</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>

                <div className="flex justify-between gap-3 text-gray-600">
                  <span>Delivery</span>
                  <span className="font-medium text-gray-900">
                    रू 0.00
                  </span>
                </div>

                <div className="flex justify-between gap-3 border-t border-gray-200 pt-4 text-base font-bold text-gray-900">
                  <span>Total</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={processing || selectedItems.length === 0}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#BE1E2D] px-5 py-3.5 font-semibold text-white transition hover:bg-[#a71927] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {processing ? (
                  <>
                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                    Processing...
                  </>
                ) : (
                  <>
                    {paymentMethod === "cod"
                      ? "Place order"
                      : "Continue to payment"}
                  </>
                )}
              </button>

              <div className="mt-4 flex items-start gap-2 text-xs leading-5 text-gray-500">
                <ShieldCheck className="mt-0.5 h-4 w-4 flex-shrink-0 text-green-600" />
                Your payment is processed through the selected payment
                provider. Your order details are securely submitted.
              </div>

              <div className="mt-4 flex items-center justify-center gap-2 text-xs text-gray-500">
                <Truck size={15} />
                Delivery details are saved with your order.
              </div>
            </aside>
          </div>
        </form>
      </div>
    </div>
  );
}
