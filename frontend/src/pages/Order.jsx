
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";

const paymentStatusStyles = {
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  completed: "bg-emerald-50 text-emerald-700 border-emerald-200",
  failed: "bg-red-50 text-red-700 border-red-200",
};

const orderStatusStyles = {
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  processing: "bg-blue-50 text-blue-700 border-blue-200",
  delivered: "bg-emerald-50 text-emerald-700 border-emerald-200",
  cancelled: "bg-gray-100 text-gray-600 border-gray-200",
};

const progressStatuses = ["pending", "processing", "delivered"];

const statusDescriptions = {
  pending: "Your order has been received and is waiting for processing.",
  processing: "Your order is being prepared.",
  delivered: "Your order has been delivered successfully.",
  cancelled: "This order has been cancelled.",
};

function formatCurrency(value) {
  return `रू ${Number(value || 0).toLocaleString("en-IN")}`;
}

function formatDate(value) {
  if (!value) return "Date unavailable";

  return new Date(value).toLocaleDateString("en-IN", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function formatDateTime(value) {
  if (!value) return "Date unavailable";

  return new Date(value).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function StatusBadge({ label, value, styleMap }) {
  const classes =
    styleMap[value] || "bg-gray-50 text-gray-600 border-gray-200";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold capitalize ${classes}`}
    >
      {label}: {value || "Unknown"}
    </span>
  );
}

function OrderProgress({ order }) {
  const currentStatus = order.orderStatus || "pending";
  const history = order.orderStatusHistory || [];

  if (currentStatus === "cancelled") {
    return (
      <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-gray-500" />
          <p className="font-semibold text-gray-800">Order Cancelled</p>
        </div>
        <p className="mt-2 text-sm text-gray-600">
          {statusDescriptions.cancelled}
        </p>
      </div>
    );
  }

  const currentIndex = progressStatuses.indexOf(currentStatus);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-3 gap-2">
        {progressStatuses.map((status, index) => {
          const completed = index <= currentIndex;
          const active = index === currentIndex;

          return (
            <div key={status} className="relative">
              <div
                className={`mb-2 h-1.5 rounded-full ${
                  completed ? "bg-emerald-500" : "bg-gray-200"
                }`}
              />

              <p
                className={`text-xs font-semibold capitalize ${
                  active ? "text-gray-900" : "text-gray-500"
                }`}
              >
                {status}
              </p>
            </div>
          );
        })}
      </div>

      <p className="text-sm text-gray-600">
        {statusDescriptions[currentStatus] ||
          "Your order status is being updated."}
      </p>

      {history.length > 0 ? (
        <div className="border-t border-gray-100 pt-4">
          <h4 className="mb-3 text-sm font-semibold text-gray-800">
            Status History
          </h4>

          <div className="space-y-3">
            {history.map((entry, index) => (
              <div
                key={`${entry.status}-${entry.changedAt}-${index}`}
                className="flex items-start gap-3"
              >
                <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-emerald-500" />

                <div>
                  <p className="text-sm font-medium capitalize text-gray-800">
                    {entry.status}
                  </p>
                  <p className="text-xs text-gray-500">
                    {formatDateTime(entry.changedAt)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <p className="border-t border-gray-100 pt-3 text-xs text-gray-500">
          No status updates have been recorded yet.
        </p>
      )}
    </div>
  );
}

export default function Order() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [expandedId, setExpandedId] = useState(null);

  const fetchOrders = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await axios.get("/orders/my-orders", {
        withCredentials: true,
      });

      setOrders(response.data.orders || []);
    } catch (err) {
      console.error("Fetch orders error:", err);

      setError(
        err.response?.data?.message || "Failed to load your orders."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-gray-800" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="w-full max-w-md rounded-xl border border-gray-200 bg-white p-8 text-center shadow-sm">
          <h2 className="text-xl font-semibold text-gray-900">
            Unable to load orders
          </h2>

          <p className="mt-2 text-sm text-gray-500">{error}</p>

          <button
            onClick={fetchOrders}
            className="mt-5 rounded-lg bg-gray-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-gray-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="max-w-md rounded-xl border border-gray-200 bg-white p-8 text-center shadow-sm">
          <div className="mb-4 text-5xl">📦</div>

          <h2 className="text-2xl font-bold text-gray-900">
            No Orders Yet
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            You haven't placed any orders yet. Start shopping to see your
            orders here.
          </p>

          <Link
            to="/products"
            className="mt-6 inline-flex rounded-lg bg-gray-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-gray-700"
          >
            Start Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 sm:py-10">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
              My Orders
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              View your purchases and track their delivery status.
            </p>
          </div>

          <button
            onClick={fetchOrders}
            className="rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-100"
          >
            Refresh Orders
          </button>
        </div>

        <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-gray-200 bg-white p-4">
            <p className="text-xs text-gray-500">Total Orders</p>
            <p className="mt-1 text-2xl font-bold text-gray-900">
              {orders.length}
            </p>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-4">
            <p className="text-xs text-gray-500">Processing</p>
            <p className="mt-1 text-2xl font-bold text-blue-600">
              {orders.filter((o) => o.orderStatus === "processing").length}
            </p>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-4">
            <p className="text-xs text-gray-500">Delivered</p>
            <p className="mt-1 text-2xl font-bold text-emerald-600">
              {orders.filter((o) => o.orderStatus === "delivered").length}
            </p>
          </div>
        </div>

        <div className="space-y-5">
          {orders.map((order) => {
            const isExpanded = expandedId === order._id;

            return (
              <div
                key={order._id}
                className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm"
              >
                <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-xs text-gray-500">Order placed</p>

                    <p className="mt-1 font-semibold text-gray-900">
                      {formatDate(order.createdAt)}
                    </p>

                    <p className="mt-1 text-xs text-gray-400">
                      Order ID:{" "}
                      {order.purchaseOrderId || order._id}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <StatusBadge
                      label="Payment"
                      value={order.status}
                      styleMap={paymentStatusStyles}
                    />

                    <StatusBadge
                      label="Delivery"
                      value={order.orderStatus || "pending"}
                      styleMap={orderStatusStyles}
                    />
                  </div>
                </div>

                <div className="p-5">
                  <div className="mb-5">
                    <h3 className="mb-4 text-sm font-semibold text-gray-900">
                      Delivery Progress
                    </h3>

                    <OrderProgress order={order} />
                  </div>

                  <div className="border-t border-gray-100 pt-4">
                    <h3 className="mb-3 text-sm font-semibold text-gray-900">
                      Order Items ({order.items?.length || 0})
                    </h3>

                    <div className="space-y-4">
                      {(order.items || []).map((item, index) => (
                        <div
                          key={item._id || index}
                          className="flex items-center gap-3"
                        >
                          <img
                            src={
                              item.image ||
                              "https://placehold.co/80x80/fafafa/cccccc?text=No+Image"
                            }
                            alt={item.name || "Product"}
                            className="h-16 w-16 shrink-0 rounded-lg border border-gray-100 bg-gray-50 object-cover"
                          />

                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium text-gray-900">
                              {item.name}
                            </p>

                            <p className="mt-1 text-xs text-gray-500">
                              Qty: {item.quantity} ×{" "}
                              {formatCurrency(item.price)}
                            </p>
                          </div>

                          <p className="whitespace-nowrap text-sm font-semibold text-gray-900">
                            {formatCurrency(
                              item.totalPrice ??
                                Number(item.price || 0) *
                                  Number(item.quantity || 0)
                            )}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col justify-between gap-3 border-t border-gray-100 bg-gray-50/70 px-5 py-4 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-xs text-gray-500">Order Total</p>
                    <p className="text-xl font-bold text-gray-900">
                      {formatCurrency(order.totalAmount)}
                    </p>
                  </div>

                  <button
                    onClick={() =>
                      setExpandedId(isExpanded ? null : order._id)
                    }
                    className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100"
                  >
                    {isExpanded ? "Hide Details" : "View Details"}
                  </button>
                </div>

                {isExpanded && (
                  <div className="border-t border-gray-100 bg-white p-5">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <p className="text-xs text-gray-500">Payment Method</p>
                        <p className="mt-1 text-sm font-medium capitalize text-gray-800">
                          {order.paymentMethod || "Not available"}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-gray-500">Payment Status</p>
                        <p className="mt-1 text-sm font-medium capitalize text-gray-800">
                          {order.status || "Unknown"}
                        </p>
                      </div>

                      {order.transactionId && (
                        <div>
                          <p className="text-xs text-gray-500">
                            Transaction ID
                          </p>
                          <p className="mt-1 break-all text-sm text-gray-800">
                            {order.transactionId}
                          </p>
                        </div>
                      )}

                      <div>
                        <p className="text-xs text-gray-500">Order Date</p>
                        <p className="mt-1 text-sm text-gray-800">
                          {formatDateTime(order.createdAt)}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
