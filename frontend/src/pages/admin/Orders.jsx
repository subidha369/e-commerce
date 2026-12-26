
import { Fragment, useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";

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

const allowedTransitions = {
  pending: ["processing", "cancelled"],
  processing: ["delivered", "cancelled"],
  delivered: [],
  cancelled: [],
};

function StatusBadge({ styleMap, value }) {
  const classes =
    styleMap[value] || "bg-gray-50 text-gray-600 border-gray-200";

  return (
    <span
      className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold capitalize ${classes}`}
    >
      {value || "Unknown"}
    </span>
  );
}

function formatDate(value) {
  if (!value) return "—";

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

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [filter, setFilter] = useState("all");
  const [expandedId, setExpandedId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  const fetchOrders = async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const response = await axios.get("/orders", {
        withCredentials: true,
      });

      setOrders(response.data.orders || []);
      setError("");
    } catch (err) {
      console.error("Fetch orders error:", err);

      const message =
        err.response?.data?.message || "Failed to load orders.";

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

  const handleStatusChange = async (orderId, newOrderStatus) => {
    setUpdatingId(orderId);

    try {
      const response = await axios.patch(
        `/orders/${orderId}/status`,
        { orderStatus: newOrderStatus },
        { withCredentials: true }
      );

      const updatedOrder = response.data.order;

      if (!updatedOrder?.orderStatus) {
        throw new Error("The server did not return the updated order.");
      }

      setOrders((previousOrders) =>
        previousOrders.map((order) =>
          order._id === orderId
            ? {
                ...order,
                orderStatus: updatedOrder.orderStatus,
                orderStatusHistory:
                  updatedOrder.orderStatusHistory || order.orderStatusHistory,
              }
            : order
        )
      );

      if (response.data.notificationSent === true) {
        toast.success("Order updated and customer notified.");
      } else if (response.data.notificationSent === false) {
        toast.error(
          "Order updated, but customer email could not be sent."
        );
      } else {
        toast.success(response.data.message || "Order updated.");
      }
    } catch (err) {
      console.error("Update status error:", err);

      toast.error(
        err.response?.data?.message ||
          err.message ||
          "Failed to update order status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredOrders = orders.filter((order) => {
    const matchesStatus =
      filter === "all" || order.orderStatus === filter;

    const search = searchTerm.trim().toLowerCase();

    const matchesSearch =
      !search ||
      (order.purchaseOrderId || order._id).toLowerCase().includes(search) ||
      order.userId?.name?.toLowerCase().includes(search) ||
      order.userId?.email?.toLowerCase().includes(search);

    return matchesStatus && matchesSearch;
  });

  if (loading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center rounded-xl border border-gray-200 bg-white">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-gray-800" />
      </div>
    );
  }

  if (error && orders.length === 0) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="text-2xl font-bold text-gray-900">
          Orders Management
        </h2>
        <p className="mt-2 text-sm text-red-600">{error}</p>
        <button
          onClick={() => fetchOrders(true)}
          disabled={refreshing}
          className="mt-4 rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700 disabled:opacity-50"
        >
          {refreshing ? "Retrying..." : "Try Again"}
        </button>
      </div>
    );
  }

  const summary = [
    { label: "Total Orders", value: orders.length },
    {
      label: "Pending",
      value: orders.filter((o) => o.orderStatus === "pending").length,
    },
    {
      label: "Processing",
      value: orders.filter((o) => o.orderStatus === "processing").length,
    },
    {
      label: "Delivered",
      value: orders.filter((o) => o.orderStatus === "delivered").length,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            Orders Management
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Manage customer orders and monitor fulfillment progress.
          </p>
        </div>

        <button
          onClick={() => fetchOrders(true)}
          disabled={refreshing}
          className="rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
        >
          {refreshing ? "Refreshing..." : "Refresh Orders"}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {summary.map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
          >
            <p className="text-sm text-gray-500">{item.label}</p>
            <p className="mt-2 text-2xl font-bold text-gray-900">
              {item.value}
            </p>
          </div>
        ))}
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="space-y-4 border-b border-gray-100 p-5">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              All Orders
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              {filteredOrders.length} order
              {filteredOrders.length === 1 ? "" : "s"} found
            </p>
          </div>

          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by order ID, customer name or email..."
            className="w-full rounded-lg border border-gray-200 px-4 py-2.5 text-sm text-gray-700 outline-none transition placeholder:text-gray-400 focus:border-gray-400 focus:ring-2 focus:ring-gray-100"
          />

          <div className="flex flex-wrap gap-2">
            {["all", "pending", "processing", "delivered", "cancelled"].map(
              (status) => (
                <button
                  key={status}
                  onClick={() => setFilter(status)}
                  className={`rounded-lg border px-3 py-2 text-xs font-semibold capitalize transition ${
                    filter === status
                      ? "border-gray-900 bg-gray-900 text-white"
                      : "border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  {status}
                </button>
              )
            )}
          </div>
        </div>

        {filteredOrders.length === 0 ? (
          <div className="px-4 py-16 text-center">
            <p className="font-medium text-gray-700">No orders found.</p>
            <p className="mt-1 text-sm text-gray-400">
              Try changing your search or filter.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50 text-gray-500">
                  {[
                    "Order",
                    "Customer",
                    "Items",
                    "Total",
                    "Payment",
                    "Order Status",
                    "Date",
                    "Update",
                  ].map((heading) => (
                    <th
                      key={heading}
                      className="whitespace-nowrap px-5 py-4 font-medium"
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {filteredOrders.map((order) => {
                  const currentStatus = order.orderStatus || "pending";
                  const isFinal =
                    currentStatus === "delivered" ||
                    currentStatus === "cancelled";

                  const nextStatuses =
                    allowedTransitions[currentStatus] || [];

                  return (
                    <Fragment key={order._id}>
                      <tr className="border-b border-gray-50 transition hover:bg-gray-50/70">
                        <td className="px-5 py-4">
                          <button
                            onClick={() =>
                              setExpandedId(
                                expandedId === order._id ? null : order._id
                              )
                            }
                            className="text-left font-semibold text-gray-900 hover:underline"
                          >
                            {order.purchaseOrderId || order._id.slice(-8)}
                          </button>
                        </td>

                        <td className="px-5 py-4 text-gray-700">
                          <p className="whitespace-nowrap">
                            {order.userId?.name || "Unknown"}
                          </p>
                          <p className="mt-1 text-xs text-gray-400">
                            {order.userId?.email || ""}
                          </p>
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 text-gray-500">
                          {order.items?.length || 0} item
                          {order.items?.length === 1 ? "" : "s"}
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 font-semibold text-gray-900">
                          रू{" "}
                          {Number(order.totalAmount || 0).toLocaleString(
                            "en-IN"
                          )}
                        </td>

                        <td className="px-5 py-4">
                          <StatusBadge
                            styleMap={paymentStatusStyles}
                            value={order.status}
                          />
                        </td>

                        <td className="px-5 py-4">
                          <StatusBadge
                            styleMap={orderStatusStyles}
                            value={currentStatus}
                          />
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 text-gray-500">
                          {formatDate(order.createdAt)}
                        </td>

                        <td className="px-5 py-4">
                          {isFinal ? (
                            <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-gray-100 px-3 py-2 text-xs font-semibold text-gray-500">
                              <span>✓</span> Final Status
                            </span>
                          ) : (
                            <select
                              value={currentStatus}
                              disabled={updatingId === order._id}
                              onChange={(e) =>
                                handleStatusChange(order._id, e.target.value)
                              }
                              className="min-w-[125px] rounded-lg border border-gray-200 bg-white px-2 py-2 text-xs capitalize text-gray-700 outline-none focus:border-gray-400 disabled:opacity-50"
                            >
                              <option value={currentStatus} disabled>
                                {currentStatus}
                              </option>
                              {nextStatuses.map((option) => (
                                <option
                                  key={option}
                                  value={option}
                                  className="capitalize"
                                >
                                  {option}
                                </option>
                              ))}
                            </select>
                          )}

                          {updatingId === order._id && (
                            <p className="mt-1 text-xs text-gray-400">
                              Updating...
                            </p>
                          )}
                        </td>
                      </tr>

                      {expandedId === order._id && (
                        <tr className="bg-gray-50">
                          <td colSpan={8} className="px-5 py-5">
                            <div className="space-y-5">
                              <div>
                                <h4 className="mb-3 font-semibold text-gray-800">
                                  Order Items
                                </h4>

                                {order.items?.length > 0 ? (
                                  <div className="space-y-3">
                                    {order.items.map((item, index) => (
                                      <div
                                        key={item._id || index}
                                        className="flex flex-wrap items-center gap-3"
                                      >
                                        <img
                                          src={
                                            item.image ||
                                            "https://placehold.co/48x48/fafafa/cccccc?text=No+Image"
                                          }
                                          alt={item.name || "Product"}
                                          className="h-12 w-12 rounded-lg border border-gray-200 bg-white object-cover"
                                        />

                                        <div className="min-w-[120px] flex-1">
                                          <p className="text-sm font-medium text-gray-800">
                                            {item.name}
                                          </p>
                                          <p className="mt-1 text-xs text-gray-500">
                                            Quantity: {item.quantity}
                                          </p>
                                        </div>

                                        <p className="text-sm text-gray-600">
                                          रू{" "}
                                          {Number(
                                            item.price || 0
                                          ).toLocaleString("en-IN")}{" "}
                                          × {item.quantity}
                                        </p>

                                        <p className="text-sm font-semibold text-gray-900">
                                          रू{" "}
                                          {Number(
                                            item.totalPrice ??
                                              item.price * item.quantity
                                          ).toLocaleString("en-IN")}
                                        </p>
                                      </div>
                                    ))}
                                  </div>
                                ) : (
                                  <p className="text-sm text-gray-500">
                                    No item details available.
                                  </p>
                                )}
                              </div>

                              <div className="border-t border-gray-200 pt-4">
                                <div className="flex items-center justify-between">
                                  <span className="font-semibold text-gray-700">
                                    Order Total
                                  </span>
                                  <span className="font-bold text-gray-900">
                                    रू{" "}
                                    {Number(
                                      order.totalAmount || 0
                                    ).toLocaleString("en-IN")}
                                  </span>
                                </div>
                              </div>

                              <div className="border-t border-gray-200 pt-4">
                                <h4 className="mb-3 font-semibold text-gray-800">
                                  Order Status History
                                </h4>

                                {order.orderStatusHistory?.length > 0 ? (
                                  <div className="space-y-3">
                                    {order.orderStatusHistory.map(
                                      (entry, index) => (
                                        <div
                                          key={`${entry.status}-${index}`}
                                          className="flex items-start gap-3"
                                        >
                                          <span className="mt-1 h-2.5 w-2.5 rounded-full bg-gray-700" />
                                          <div>
                                            <p className="text-sm font-medium capitalize text-gray-800">
                                              {entry.status}
                                            </p>
                                            <p className="text-xs text-gray-500">
                                              {formatDateTime(entry.changedAt)}
                                            </p>
                                          </div>
                                        </div>
                                      )
                                    )}
                                  </div>
                                ) : (
                                  <p className="text-sm text-gray-500">
                                    No status history recorded yet. New status
                                    changes will appear here.
                                  </p>
                                )}
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
