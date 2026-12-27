
import { useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import {
  Package,
  RefreshCw,
  ShoppingBag,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  Clock,
  Truck,
  XCircle,
  CreditCard,
  MapPin,
  CalendarDays,
  Receipt,
  Wallet,
  AlertCircle,
} from "lucide-react";

const paymentStyles = {
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  completed: "bg-emerald-50 text-emerald-700 border-emerald-200",
  failed: "bg-red-50 text-red-700 border-red-200",
};

const deliveryStyles = {
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  processing: "bg-blue-50 text-blue-700 border-blue-200",
  delivered: "bg-emerald-50 text-emerald-700 border-emerald-200",
  cancelled: "bg-gray-100 text-gray-600 border-gray-200",
};

const deliverySteps = [
  { status: "pending", label: "Order Placed", icon: ShoppingBag },
  { status: "processing", label: "Processing", icon: Package },
  { status: "delivered", label: "Delivered", icon: Truck },
];

function Badge({ value, styles }) {
  const normalized = String(value || "unknown").trim().toLowerCase();

  return (
    <span
      className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold capitalize ${
        styles[normalized] || "border-gray-200 bg-gray-50 text-gray-600"
      }`}
    >
      {normalized}
    </span>
  );
}

function formatCurrency(value) {
  return Number(value || 0).toLocaleString("en-NP");
}

function formatDate(value) {
  if (!value) return "Date unavailable";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return date.toLocaleDateString("en-NP", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function formatDateTime(value) {
  if (!value) return "Date unavailable";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return date.toLocaleString("en-NP", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function getPaymentLabel(method) {
  const normalized = String(method || "").trim().toLowerCase();

  const labels = {
    cod: "Cash on Delivery",
    khalti: "Khalti",
    esewa: "eSewa",
  };

  return labels[normalized] || method || "Not available";
}

function getDeliveryProgress(status) {
  const normalized = String(status || "pending").toLowerCase();

  if (normalized === "cancelled") return -1;
  if (normalized === "delivered") return 3;
  if (normalized === "processing") return 2;

  return 1;
}

function DeliveryProgress({ status }) {
  const normalized = String(status || "pending").toLowerCase();

  if (normalized === "cancelled") {
    return (
      <div className="flex items-center gap-3 rounded-lg border border-gray-200 bg-gray-50 p-4">
        <div className="rounded-full bg-gray-200 p-2 text-gray-600">
          <XCircle size={20} />
        </div>
        <div>
          <p className="text-sm font-semibold text-gray-800">
            Order Cancelled
          </p>
          <p className="mt-1 text-xs text-gray-500">
            This order has been cancelled.
          </p>
        </div>
      </div>
    );
  }

  const progress = getDeliveryProgress(normalized);

  return (
    <div className="grid grid-cols-3 gap-2">
      {deliverySteps.map((step, index) => {
        const Icon = step.icon;
        const active = index < progress;
        const current =
          (normalized === "pending" && index === 0) ||
          (normalized === "processing" && index === 1) ||
          (normalized === "delivered" && index === 2);

        return (
          <div key={step.status} className="relative text-center">
            <div
              className={`mx-auto flex h-10 w-10 items-center justify-center rounded-full border ${
                active || current
                  ? "border-gray-900 bg-gray-900 text-white"
                  : "border-gray-200 bg-gray-100 text-gray-400"
              }`}
            >
              {active ? <CheckCircle2 size={19} /> : <Icon size={19} />}
            </div>

            <p
              className={`mt-2 text-xs font-medium ${
                active || current ? "text-gray-900" : "text-gray-400"
              }`}
            >
              {step.label}
            </p>

            {index < 2 && (
              <div
                className={`absolute left-[calc(50%+25px)] top-5 h-0.5 w-[calc(100%-42px)] ${
                  index === 0 && progress >= 2
                    ? "bg-gray-900"
                    : index === 1 && progress >= 3
                      ? "bg-gray-900"
                      : "bg-gray-200"
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

function InfoItem({ label, value, icon: Icon }) {
  return (
    <div className="flex items-start gap-3">
      {Icon && <Icon size={17} className="mt-0.5 shrink-0 text-gray-400" />}
      <div className="min-w-0">
        <p className="text-xs text-gray-500">{label}</p>
        <p className="mt-1 break-words text-sm font-medium text-gray-800">
          {value || "—"}
        </p>
      </div>
    </div>
  );
}

export default function Order() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [expandedId, setExpandedId] = useState(null);

  const fetchOrders = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    try {
      const response = await axios.get("/orders/my-orders", {
        withCredentials: true,
      });

      setOrders(response.data.orders || []);
      setError("");
    } catch (err) {
      console.error("Fetch my orders error:", err);

      const message =
        err.response?.data?.message || "Unable to load your orders.";

      setError(message);

      if (isRefresh) toast.error(message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[350px] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-gray-900" />
      </div>
    );
  }

  if (error && orders.length === 0) {
    return (
      <div className="mx-auto max-w-4xl rounded-xl border border-gray-200 bg-white p-8 text-center">
        <AlertCircle size={35} className="mx-auto text-red-500" />
        <h2 className="mt-3 text-lg font-semibold text-gray-900">
          Unable to load orders
        </h2>
        <p className="mt-2 text-sm text-gray-500">{error}</p>

        <button
          onClick={() => fetchOrders(true)}
          disabled={refreshing}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-gray-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-gray-700 disabled:opacity-50"
        >
          <RefreshCw size={16} />
          {refreshing ? "Retrying..." : "Try Again"}
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
              My Orders
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              View your purchases, payment information and delivery progress.
            </p>
          </div>

          <button
            onClick={() => fetchOrders(true)}
            disabled={refreshing}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-100 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={refreshing ? "animate-spin" : ""}
            />
            {refreshing ? "Refreshing..." : "Refresh Orders"}
          </button>
        </div>

        {/* Order count */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-gray-100 p-2.5">
                <ShoppingBag size={20} className="text-gray-700" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Total Orders</p>
                <p className="text-xl font-bold text-gray-900">
                  {orders.length}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-amber-50 p-2.5">
                <Clock size={20} className="text-amber-600" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Pending Orders</p>
                <p className="text-xl font-bold text-gray-900">
                  {
                    orders.filter(
                      (order) =>
                        String(order.orderStatus).toLowerCase() === "pending"
                    ).length
                  }
                </p>
              </div>
            </div>
          </div>

          <div className="col-span-2 rounded-xl border border-gray-200 bg-white p-5 sm:col-span-1">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-emerald-50 p-2.5">
                <CheckCircle2 size={20} className="text-emerald-600" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Delivered Orders</p>
                <p className="text-xl font-bold text-gray-900">
                  {
                    orders.filter(
                      (order) =>
                        String(order.orderStatus).toLowerCase() === "delivered"
                    ).length
                  }
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Orders list */}
        {orders.length === 0 ? (
          <div className="rounded-xl border border-gray-200 bg-white px-5 py-16 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gray-100">
              <Package size={30} className="text-gray-400" />
            </div>
            <h2 className="mt-4 text-lg font-semibold text-gray-900">
              No orders yet
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              Your orders will appear here after you complete a purchase.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {orders.map((order) => {
              const delivery = order.deliveryInfo || {};
              const paymentStatus = String(order.status || "pending")
                .trim()
                .toLowerCase();
              const deliveryStatus = String(order.orderStatus || "pending")
                .trim()
                .toLowerCase();
              const paymentMethod = String(order.paymentMethod || "")
                .trim()
                .toLowerCase();

              const isExpanded = expandedId === order._id;
              const history =
                order.orderStatusHistory || order.history || [];

              return (
                <div
                  key={order._id}
                  className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm"
                >
                  {/* Order header */}
                  <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center">
                    <div>
                      <p className="text-xs font-medium text-gray-500">
                        Order ID
                      </p>
                      <p className="mt-1 break-all text-sm font-bold text-gray-900">
                        {order.purchaseOrderId || order._id}
                      </p>
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-gray-400">
                        <CalendarDays size={13} />
                        {formatDate(order.createdAt)}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <Badge
                        value={paymentStatus}
                        styles={paymentStyles}
                      />
                      <Badge
                        value={deliveryStatus}
                        styles={deliveryStyles}
                      />
                    </div>
                  </div>

                  <div className="space-y-5 p-5">
                    {/* Products */}
                    <div className="space-y-4">
                      {order.items?.map((item, index) => (
                        <div
                          key={item._id || index}
                          className="flex items-center gap-4"
                        >
                          <img
                            src={
                              item.image ||
                              "https://placehold.co/80x80/fafafa/cccccc?text=Product"
                            }
                            alt={item.name || "Product"}
                            className="h-16 w-16 rounded-lg border border-gray-200 bg-white object-cover"
                          />

                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold text-gray-900">
                              {item.name || "Product"}
                            </p>
                            <p className="mt-1 text-xs text-gray-500">
                              Quantity: {item.quantity}
                            </p>
                            <p className="mt-1 text-xs text-gray-500">
                              रू {formatCurrency(item.price)} each
                            </p>
                          </div>

                          <p className="whitespace-nowrap text-sm font-bold text-gray-900">
                            रू{" "}
                            {formatCurrency(
                              item.totalPrice ??
                                item.price * item.quantity
                            )}
                          </p>
                        </div>
                      ))}
                    </div>

                    {/* Total and payment */}
                    <div className="flex flex-col justify-between gap-4 border-t border-gray-100 pt-4 sm:flex-row sm:items-center">
                      <div>
                        <p className="text-xs text-gray-500">Payment Method</p>
                        <p className="mt-1 flex items-center gap-2 text-sm font-semibold text-gray-800">
                          <Wallet size={16} className="text-gray-500" />
                          {getPaymentLabel(order.paymentMethod)}
                        </p>
                      </div>

                      <div className="sm:text-right">
                        <p className="text-xs text-gray-500">Order Total</p>
                        <p className="mt-1 text-xl font-bold text-gray-900">
                          रू {formatCurrency(order.totalAmount)}
                        </p>
                      </div>
                    </div>

                    {/* Payment message */}
                    {paymentStatus === "pending" && (
                      <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-3">
                        <Clock
                          size={18}
                          className="mt-0.5 shrink-0 text-amber-600"
                        />
                        <div>
                          <p className="text-sm font-semibold text-amber-800">
                            Payment Pending
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-amber-700">
                            {paymentMethod === "cod"
                              ? "Your payment will be confirmed after cash is collected on delivery."
                              : "Your payment has not yet been confirmed. Please wait for payment verification."}
                          </p>
                        </div>
                      </div>
                    )}

                    {paymentStatus === "completed" && (
                      <div className="flex items-start gap-3 rounded-lg border border-emerald-200 bg-emerald-50 p-3">
                        <CheckCircle2
                          size={18}
                          className="mt-0.5 shrink-0 text-emerald-600"
                        />
                        <div>
                          <p className="text-sm font-semibold text-emerald-800">
                            Payment Successful
                          </p>
                          <p className="mt-1 text-xs text-emerald-700">
                            Your payment has been successfully confirmed.
                          </p>
                        </div>
                      </div>
                    )}

                    {paymentStatus === "failed" && (
                      <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-3">
                        <XCircle
                          size={18}
                          className="mt-0.5 shrink-0 text-red-600"
                        />
                        <div>
                          <p className="text-sm font-semibold text-red-800">
                            Payment Failed
                          </p>
                          <p className="mt-1 text-xs text-red-700">
                            Your payment could not be confirmed.
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Delivery progress */}
                    <div className="rounded-lg border border-gray-100 bg-gray-50 p-4">
                      <div className="mb-5 flex items-center justify-between gap-3">
                        <h3 className="text-sm font-semibold text-gray-900">
                          Delivery Progress
                        </h3>
                        <Badge
                          value={deliveryStatus}
                          styles={deliveryStyles}
                        />
                      </div>
                      <DeliveryProgress status={deliveryStatus} />
                    </div>

                    {/* Expand details */}
                    <button
                      onClick={() =>
                        setExpandedId(isExpanded ? null : order._id)
                      }
                      className="flex w-full items-center justify-center gap-2 rounded-lg border border-gray-200 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
                    >
                      {isExpanded ? (
                        <>
                          Hide Details <ChevronUp size={16} />
                        </>
                      ) : (
                        <>
                          View Order Details <ChevronDown size={16} />
                        </>
                      )}
                    </button>

                    {isExpanded && (
                      <div className="space-y-5 border-t border-gray-100 pt-5">
                        {/* Delivery details */}
                        <div>
                          <h3 className="mb-4 text-sm font-semibold text-gray-900">
                            Delivery Information
                          </h3>

                          <div className="grid gap-4 sm:grid-cols-2">
                            <InfoItem
                              label="Recipient"
                              value={delivery.name}
                            />
                            <InfoItem
                              label="Phone Number"
                              value={delivery.phone}
                            />
                            <InfoItem
                              label="City / Area"
                              value={delivery.city}
                            />
                            <InfoItem
                              label="Delivery Address"
                              value={delivery.address}
                              icon={MapPin}
                            />
                            <InfoItem
                              label="Instructions"
                              value={
                                delivery.instructions ||
                                "No special instructions"
                              }
                            />
                          </div>
                        </div>

                        {/* Payment details */}
                        <div className="border-t border-gray-100 pt-5">
                          <h3 className="mb-4 text-sm font-semibold text-gray-900">
                            Payment Information
                          </h3>

                          <div className="grid gap-4 sm:grid-cols-2">
                            <InfoItem
                              label="Payment Method"
                              value={getPaymentLabel(order.paymentMethod)}
                              icon={CreditCard}
                            />
                            <div>
                              <p className="text-xs text-gray-500">
                                Payment Status
                              </p>
                              <div className="mt-1">
                                <Badge
                                  value={paymentStatus}
                                  styles={paymentStyles}
                                />
                              </div>
                            </div>
                            <InfoItem
                              label="Transaction ID"
                              value={order.transactionId}
                              icon={Receipt}
                            />
                            <InfoItem
                              label="Order Date"
                              value={formatDateTime(order.createdAt)}
                              icon={CalendarDays}
                            />
                          </div>
                        </div>

                        {/* Order history */}
                        <div className="border-t border-gray-100 pt-5">
                          <h3 className="mb-4 text-sm font-semibold text-gray-900">
                            Order Status History
                          </h3>

                          {history.length > 0 ? (
                            <div className="space-y-4">
                              {history.map((entry, index) => (
                                <div
                                  key={`${entry.status}-${index}`}
                                  className="flex items-start gap-3"
                                >
                                  <div className="mt-0.5 rounded-full bg-gray-100 p-2">
                                    <CheckCircle2
                                      size={15}
                                      className="text-gray-600"
                                    />
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium capitalize text-gray-800">
                                      {entry.status}
                                    </p>
                                    <p className="mt-1 text-xs text-gray-500">
                                      {formatDateTime(
                                        entry.changedAt ||
                                          entry.updatedAt ||
                                          entry.createdAt
                                      )}
                                    </p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <p className="text-sm text-gray-500">
                              No order history available yet.
                            </p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
