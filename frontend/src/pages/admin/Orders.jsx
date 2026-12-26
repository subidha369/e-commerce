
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

const ORDER_STATUS_OPTIONS = [
  "pending",
  "processing",
  "delivered",
  "cancelled",
];

function StatusBadge({ styleMap, value }) {
  const classes =
    styleMap[value] || "bg-gray-50 text-gray-600 border-gray-200";

  return (
    <span
      className={`inline-flex text-xs font-semibold px-3 py-1 rounded-full border capitalize ${classes}`}
    >
      {value || "Unknown"}
    </span>
  );
}

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [filter, setFilter] = useState("all");
  const [expandedId, setExpandedId] = useState(null);

  // Fetch all orders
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

      if (isRefresh) {
        toast.error(message);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // Update order fulfillment status
  const handleStatusChange = async (orderId, newOrderStatus) => {
    setUpdatingId(orderId);

    try {
      const response = await axios.patch(
        `/orders/${orderId}/status`,
        { orderStatus: newOrderStatus },
        { withCredentials: true }
      );

      const updatedStatus = response.data.order?.orderStatus;

      if (!updatedStatus) {
        throw new Error("The server did not return the updated order status.");
      }

      setOrders((previousOrders) =>
        previousOrders.map((order) =>
          order._id === orderId
            ? { ...order, orderStatus: updatedStatus }
            : order
        )
      );

      toast.success("Order status updated successfully.");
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

  // Filter orders
  const filteredOrders =
    filter === "all"
      ? orders
      : orders.filter((order) => order.orderStatus === filter);

  // Loading screen
  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 flex justify-center items-center min-h-[300px]">
        <div className="animate-spin rounded-full h-10 w-10 border-4 border-red-200 border-t-red-600" />
      </div>
    );
  }

  // Error screen
  if (error && orders.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">
              Orders Management
            </h2>
            <p className="text-red-600 mt-2">{error}</p>
          </div>

          <button
            onClick={() => fetchOrders(true)}
            disabled={refreshing}
            className="px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 disabled:opacity-50"
          >
            {refreshing ? "Retrying..." : "Try Again"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            Orders Management
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            View orders and manage their fulfillment status.
          </p>
        </div>

        <button
          onClick={() => fetchOrders(true)}
          disabled={refreshing}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-gray-200 bg-white text-gray-700 text-sm font-medium hover:bg-gray-50 disabled:opacity-50"
        >
          <span>{refreshing ? "Refreshing..." : "Refresh Orders"}</span>
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          {
            label: "Total Orders",
            value: orders.length,
          },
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
        ].map((item) => (
          <div
            key={item.label}
            className="bg-white rounded-xl border border-gray-100 shadow-sm p-5"
          >
            <p className="text-sm text-gray-500">{item.label}</p>
            <p className="text-2xl font-bold text-gray-900 mt-2">
              {item.value}
            </p>
          </div>
        ))}
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-gray-100">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">
                All Orders
              </h3>
              <p className="text-sm text-gray-500 mt-1">
                {filteredOrders.length} order
                {filteredOrders.length === 1 ? "" : "s"} found
              </p>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-2">
              {["all", ...ORDER_STATUS_OPTIONS].map((status) => (
                <button
                  key={status}
                  onClick={() => setFilter(status)}
                  className={`text-xs font-semibold px-3 py-2 rounded-lg border capitalize transition ${
                    filter === status
                      ? "bg-red-600 text-white border-red-600"
                      : "bg-white text-gray-600 border-gray-200 hover:border-red-300 hover:text-red-600"
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>
        </div>

        {filteredOrders.length === 0 ? (
          <div className="text-center py-16 px-4">
            <p className="text-gray-700 font-medium">No orders found.</p>
            <p className="text-sm text-gray-400 mt-1">
              {filter !== "all"
                ? `There are no ${filter} orders currently.`
                : "Orders will appear here when customers place them."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100 text-left text-gray-500">
                  <th className="px-5 py-4 font-medium">Order</th>
                  <th className="px-5 py-4 font-medium">Customer</th>
                  <th className="px-5 py-4 font-medium">Items</th>
                  <th className="px-5 py-4 font-medium">Total</th>
                  <th className="px-5 py-4 font-medium">Payment</th>
                  <th className="px-5 py-4 font-medium">Order Status</th>
                  <th className="px-5 py-4 font-medium">Date</th>
                  <th className="px-5 py-4 font-medium">Update</th>
                </tr>
              </thead>

              <tbody>
                {filteredOrders.map((order) => (
                  <Fragment key={order._id}>
                    <tr className="border-b border-gray-50 hover:bg-gray-50/70 transition">
                      <td className="px-5 py-4">
                        <button
                          onClick={() =>
                            setExpandedId(
                              expandedId === order._id ? null : order._id
                            )
                          }
                          className="text-red-600 font-semibold hover:underline text-left"
                        >
                          {order.purchaseOrderId || order._id.slice(-8)}
                        </button>
                      </td>

                      <td className="px-5 py-4 text-gray-700">
                        {order.userId?.name ||
                          order.userId?.email ||
                          "Unknown"}
                      </td>

                      <td className="px-5 py-4 text-gray-500 whitespace-nowrap">
                        {order.items?.length || 0} item
                        {order.items?.length === 1 ? "" : "s"}
                      </td>

                      <td className="px-5 py-4 font-semibold text-gray-900 whitespace-nowrap">
                        रू{" "}
                        {Number(order.totalAmount || 0).toLocaleString("en-IN")}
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
                          value={order.orderStatus}
                        />
                      </td>

                      <td className="px-5 py-4 text-gray-500 whitespace-nowrap">
                        {order.createdAt
                          ? new Date(order.createdAt).toLocaleDateString(
                              "en-IN",
                              {
                                year: "numeric",
                                month: "short",
                                day: "numeric",
                              }
                            )
                          : "—"}
                      </td>

                      <td className="px-5 py-4">
                        <select
                          value={order.orderStatus || "pending"}
                          disabled={updatingId === order._id}
                          onChange={(e) =>
                            handleStatusChange(order._id, e.target.value)
                          }
                          className="text-xs border border-gray-200 rounded-lg px-2 py-2 bg-white disabled:opacity-50 capitalize focus:outline-none focus:ring-2 focus:ring-red-100"
                        >
                          {ORDER_STATUS_OPTIONS.map((option) => (
                            <option
                              key={option}
                              value={option}
                              className="capitalize"
                            >
                              {option}
                            </option>
                          ))}
                        </select>

                        {updatingId === order._id && (
                          <p className="text-xs text-gray-400 mt-1">
                            Updating...
                          </p>
                        )}
                      </td>
                    </tr>

                    {/* Expanded order details */}
                    {expandedId === order._id && (
                      <tr className="bg-gray-50">
                        <td colSpan={8} className="px-5 py-5">
                          <div className="space-y-4">
                            <h4 className="font-semibold text-gray-800">
                              Order Items
                            </h4>

                            {order.items?.length > 0 ? (
                              order.items.map((item, index) => (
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
                                    className="w-12 h-12 object-cover rounded-lg border border-gray-200 bg-white"
                                  />

                                  <div className="flex-1 min-w-[120px]">
                                    <p className="text-sm font-medium text-gray-800">
                                      {item.name}
                                    </p>
                                    <p className="text-xs text-gray-500 mt-1">
                                      Quantity: {item.quantity}
                                    </p>
                                  </div>

                                  <p className="text-sm text-gray-600">
                                    रू{" "}
                                    {Number(item.price || 0).toLocaleString(
                                      "en-IN"
                                    )}{" "}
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
                              ))
                            ) : (
                              <p className="text-sm text-gray-500">
                                No item details available.
                              </p>
                            )}

                            <div className="border-t border-gray-200 pt-3 flex justify-between items-center">
                              <span className="font-semibold text-gray-700">
                                Order Total
                              </span>
                              <span className="font-bold text-gray-900">
                                रू{" "}
                                {Number(order.totalAmount || 0).toLocaleString(
                                  "en-IN"
                                )}
                              </span>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
