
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
  const normalizedValue = String(value || "").trim().toLowerCase();

  const classes =
    styleMap[normalizedValue] ||
    "bg-gray-50 text-gray-600 border-gray-200";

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

  return new Date(value).toLocaleDateString("en-NP", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function formatDateTime(value) {
  if (!value) return "Date unavailable";

  return new Date(value).toLocaleString("en-NP", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function formatCurrency(value) {
  return `रू ${Number(value || 0).toLocaleString("en-NP")}`;
}

// Escape dynamic values before inserting them into invoice HTML
function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function DetailItem({ label, value, className = "" }) {
  return (
    <div className={className}>
      <p className="text-xs font-medium text-gray-500">{label}</p>
      <p className="mt-1 break-words text-sm font-medium text-gray-800">
        {value || "—"}
      </p>
    </div>
  );
}

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [payingId, setPayingId] = useState(null);
  const [filter, setFilter] = useState("all");
  const [expandedId, setExpandedId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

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

  // Update fulfillment status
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
                  updatedOrder.orderStatusHistory ||
                  order.orderStatusHistory,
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

  // Manually confirm COD payment
  const handleMarkCodPaid = async (orderId) => {
    const confirmed = window.confirm(
      "Have you received the cash payment for this delivered order? Confirm only after collecting the cash."
    );

    if (!confirmed) return;

    setPayingId(orderId);

    try {
      const response = await axios.patch(
        `/orders/${orderId}/mark-paid`,
        {},
        { withCredentials: true }
      );

      const updatedOrder = response.data.order;

      if (updatedOrder?.status !== "completed") {
        throw new Error(
          "The server did not confirm the payment update."
        );
      }

      setOrders((previousOrders) =>
        previousOrders.map((order) =>
          order._id === orderId
            ? {
                ...order,
                status: "completed",
              }
            : order
        )
      );

      toast.success("COD payment successfully marked as paid.");
    } catch (err) {
      console.error("Mark COD as paid error:", err);

      toast.error(
        err.response?.data?.message ||
          err.message ||
          "Failed to update COD payment."
      );
    } finally {
      setPayingId(null);
    }
  };

  // Generate printable bill / invoice
  const handleGenerateBill = (order) => {
    const printWindow = window.open(
      "",
      "_blank",
      "width=900,height=700"
    );

    if (!printWindow) {
      toast.error(
        "Please allow pop-ups to generate the invoice."
      );
      return;
    }

    const delivery = order.deliveryInfo || {};
    const items = order.items || [];

    const customerName =
      delivery.name || order.userId?.name || "Customer";

    const customerEmail = order.userId?.email || "—";
    const customerPhone = delivery.phone || "—";
    const customerAddress = [
      delivery.city,
      delivery.address,
    ]
      .filter(Boolean)
      .join(", ");

    const invoiceNumber =
      order.purchaseOrderId || order._id;

    const invoiceDate = formatDateTime(order.createdAt);

    const paymentMethod =
      order.paymentMethod || "Unavailable";

    const paymentStatus =
      order.status || "Unavailable";

    const orderStatus =
      order.orderStatus || "Unavailable";

    const itemRows = items
      .map((item, index) => {
        const quantity = Number(item.quantity || 0);
        const price = Number(item.price || 0);
        const total =
          item.totalPrice ?? price * quantity;

        return `
          <tr>
            <td>${index + 1}</td>
            <td>${escapeHtml(item.name || "Product")}</td>
            <td class="center">${quantity}</td>
            <td class="right">${escapeHtml(formatCurrency(price))}</td>
            <td class="right">${escapeHtml(formatCurrency(total))}</td>
          </tr>
        `;
      })
      .join("");

    const invoiceHTML = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8" />
        <title>Invoice - ${escapeHtml(invoiceNumber)}</title>

        <style>
          * {
            box-sizing: border-box;
          }

          body {
            font-family: Arial, sans-serif;
            color: #222;
            margin: 0;
            padding: 40px;
            background: #fff;
          }

          .invoice {
            max-width: 850px;
            margin: auto;
          }

          .header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            padding-bottom: 25px;
            border-bottom: 2px solid #222;
          }

          .brand {
            font-size: 30px;
            font-weight: bold;
            color: #111;
            margin: 0;
          }

          .subtitle {
            color: #666;
            font-size: 13px;
            margin-top: 6px;
          }

          .invoice-title {
            font-size: 28px;
            font-weight: bold;
            text-align: right;
            margin: 0;
          }

          .invoice-number {
            text-align: right;
            color: #666;
            font-size: 13px;
            margin-top: 8px;
          }

          .details {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 35px;
            margin: 30px 0;
          }

          .section-title {
            font-size: 13px;
            font-weight: bold;
            color: #555;
            text-transform: uppercase;
            margin-bottom: 12px;
          }

          .detail {
            font-size: 13px;
            line-height: 1.8;
            color: #333;
          }

          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 25px;
          }

          th {
            background: #f3f4f6;
            font-size: 12px;
            text-align: left;
            padding: 13px 10px;
            border-bottom: 1px solid #ddd;
          }

          td {
            font-size: 13px;
            padding: 13px 10px;
            border-bottom: 1px solid #eee;
          }

          .center {
            text-align: center;
          }

          .right {
            text-align: right;
          }

          .total-section {
            display: flex;
            justify-content: flex-end;
            margin-top: 25px;
          }

          .total-box {
            width: 260px;
          }

          .total-row {
            display: flex;
            justify-content: space-between;
            padding: 10px 0;
            font-size: 14px;
          }

          .grand-total {
            border-top: 2px solid #222;
            font-size: 18px;
            font-weight: bold;
            margin-top: 5px;
            padding-top: 15px;
          }

          .status-section {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 15px;
            margin-top: 35px;
            padding: 18px;
            background: #f8f8f8;
            border-radius: 8px;
          }

          .status-label {
            color: #777;
            font-size: 11px;
            margin-bottom: 7px;
            text-transform: uppercase;
          }

          .status-value {
            font-size: 13px;
            font-weight: bold;
            text-transform: capitalize;
          }

          .footer {
            margin-top: 55px;
            padding-top: 20px;
            border-top: 1px solid #ddd;
            text-align: center;
            color: #777;
            font-size: 12px;
            line-height: 1.7;
          }

          @media print {
            body {
              padding: 15px;
            }

            .invoice {
              max-width: 100%;
            }
          }
        </style>
      </head>

      <body>
        <div class="invoice">

          <div class="header">
            <div>
              <h1 class="brand">GadgetHub</h1>
              <p class="subtitle">Your Trusted Gadget Store</p>
            </div>

            <div>
              <h2 class="invoice-title">INVOICE</h2>
              <p class="invoice-number">
                Invoice No: ${escapeHtml(invoiceNumber)}
              </p>
              <p class="invoice-number">
                Date: ${escapeHtml(invoiceDate)}
              </p>
            </div>
          </div>

          <div class="details">
            <div>
              <h3 class="section-title">Bill To</h3>

              <div class="detail">
                <strong>${escapeHtml(customerName)}</strong><br />
                Email: ${escapeHtml(customerEmail)}<br />
                Phone: ${escapeHtml(customerPhone)}<br />
                Address: ${escapeHtml(customerAddress || "—")}
              </div>
            </div>

            <div>
              <h3 class="section-title">Order Information</h3>

              <div class="detail">
                Order ID: ${escapeHtml(order._id)}<br />
                Payment Method: ${escapeHtml(paymentMethod)}<br />
                Payment Status: ${escapeHtml(paymentStatus)}<br />
                Order Status: ${escapeHtml(orderStatus)}
              </div>
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Product</th>
                <th class="center">Quantity</th>
                <th class="right">Unit Price</th>
                <th class="right">Total</th>
              </tr>
            </thead>

            <tbody>
              ${
                itemRows ||
                '<tr><td colspan="5">No item details available.</td></tr>'
              }
            </tbody>
          </table>

          <div class="total-section">
            <div class="total-box">
              <div class="total-row grand-total">
                <span>Grand Total</span>
                <span>${escapeHtml(
                  formatCurrency(order.totalAmount)
                )}</span>
              </div>
            </div>
          </div>

          <div class="status-section">
            <div>
              <div class="status-label">Payment Method</div>
              <div class="status-value">
                ${escapeHtml(paymentMethod)}
              </div>
            </div>

            <div>
              <div class="status-label">Payment Status</div>
              <div class="status-value">
                ${escapeHtml(paymentStatus)}
              </div>
            </div>

            <div>
              <div class="status-label">Order Status</div>
              <div class="status-value">
                ${escapeHtml(orderStatus)}
              </div>
            </div>
          </div>

          <div class="footer">
            <strong>Thank you for shopping with GadgetHub!</strong><br />
            This is a computer-generated invoice.
          </div>

        </div>

        <script>
          window.onload = function () {
            window.print();
          };
        </script>
      </body>
      </html>
    `;

    printWindow.document.open();
    printWindow.document.write(invoiceHTML);
    printWindow.document.close();
  };

  // Search and filter
  const filteredOrders = orders.filter((order) => {
    const orderStatus = String(
      order.orderStatus || "pending"
    )
      .trim()
      .toLowerCase();

    const matchesStatus =
      filter === "all" || orderStatus === filter;

    const search = searchTerm.trim().toLowerCase();

    const orderId = String(
      order.purchaseOrderId || order._id || ""
    ).toLowerCase();

    const customerName = String(
      order.deliveryInfo?.name || order.userId?.name || ""
    ).toLowerCase();

    const customerEmail = String(
      order.userId?.email || ""
    ).toLowerCase();

    const phone = String(
      order.deliveryInfo?.phone || ""
    ).toLowerCase();

    const matchesSearch =
      !search ||
      orderId.includes(search) ||
      customerName.includes(search) ||
      customerEmail.includes(search) ||
      phone.includes(search);

    return matchesStatus && matchesSearch;
  });

  // Loading
  if (loading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center rounded-xl border border-gray-200 bg-white">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-gray-800" />
      </div>
    );
  }

  // Error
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

  // Summary
  const summary = [
    {
      label: "Total Orders",
      value: orders.length,
    },
    {
      label: "Pending",
      value: orders.filter(
        (order) =>
          String(order.orderStatus).toLowerCase() === "pending"
      ).length,
    },
    {
      label: "Processing",
      value: orders.filter(
        (order) =>
          String(order.orderStatus).toLowerCase() === "processing"
      ).length,
    },
    {
      label: "Delivered",
      value: orders.filter(
        (order) =>
          String(order.orderStatus).toLowerCase() === "delivered"
      ).length,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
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

      {/* Summary Cards */}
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

      {/* Orders Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        {/* Search and Filters */}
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
            placeholder="Search by order ID, customer name, email or phone..."
            className="w-full rounded-lg border border-gray-200 px-4 py-2.5 text-sm text-gray-700 outline-none transition placeholder:text-gray-400 focus:border-gray-400 focus:ring-2 focus:ring-gray-100"
          />

          <div className="flex flex-wrap gap-2">
            {[
              "all",
              "pending",
              "processing",
              "delivered",
              "cancelled",
            ].map((status) => (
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
            ))}
          </div>
        </div>

        {/* Empty State */}
        {filteredOrders.length === 0 ? (
          <div className="px-4 py-16 text-center">
            <p className="font-medium text-gray-700">
              No orders found.
            </p>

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
                  const currentStatus = String(
                    order.orderStatus || "pending"
                  )
                    .trim()
                    .toLowerCase();

                  const paymentMethod = String(
                    order.paymentMethod || ""
                  )
                    .trim()
                    .toLowerCase();

                  const paymentStatus = String(
                    order.status || ""
                  )
                    .trim()
                    .toLowerCase();

                  const isFinal =
                    currentStatus === "delivered" ||
                    currentStatus === "cancelled";

                  const nextStatuses =
                    allowedTransitions[currentStatus] || [];

                  const delivery = order.deliveryInfo || {};

                  return (
                    <Fragment key={order._id}>
                      {/* Main Order Row */}
                      <tr className="border-b border-gray-50 transition hover:bg-gray-50/70">
                        <td className="px-5 py-4">
                          <button
                            onClick={() =>
                              setExpandedId(
                                expandedId === order._id
                                  ? null
                                  : order._id
                              )
                            }
                            className="text-left font-semibold text-gray-900 hover:underline"
                          >
                            {order.purchaseOrderId ||
                              order._id.slice(-8)}

                            <span className="ml-2 text-xs font-normal text-gray-400">
                              {expandedId === order._id ? "−" : "+"}
                            </span>
                          </button>
                        </td>

                        <td className="px-5 py-4 text-gray-700">
                          <p className="whitespace-nowrap">
                            {delivery.name ||
                              order.userId?.name ||
                              "Unknown"}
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
                          {formatCurrency(order.totalAmount)}
                        </td>

                        <td className="px-5 py-4">
                          <StatusBadge
                            styleMap={paymentStatusStyles}
                            value={paymentStatus}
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
                                handleStatusChange(
                                  order._id,
                                  e.target.value
                                )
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

                      {/* Expanded Order Details */}
                      {expandedId === order._id && (
                        <tr className="bg-gray-50">
                          <td colSpan={8} className="px-5 py-5">
                            <div className="space-y-6">

                              {/* Generate Bill Button */}
                              <div className="flex justify-end">
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleGenerateBill(order)
                                  }
                                  className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
                                >
                                  Generate Bill / Invoice
                                </button>
                              </div>

                              {/* Customer & Delivery Details */}
                              <div className="rounded-xl border border-gray-200 bg-white p-5">
                                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                                  <h4 className="font-semibold text-gray-900">
                                    Customer & Delivery Details
                                  </h4>

                                  <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium capitalize text-gray-600">
                                    {paymentMethod ||
                                      "Payment method unavailable"}
                                  </span>
                                </div>

                                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                                  <DetailItem
                                    label="Customer Name"
                                    value={
                                      delivery.name ||
                                      order.userId?.name
                                    }
                                  />

                                  <DetailItem
                                    label="Email Address"
                                    value={order.userId?.email}
                                  />

                                  <DetailItem
                                    label="Phone Number"
                                    value={delivery.phone}
                                  />

                                  <DetailItem
                                    label="City / Area"
                                    value={delivery.city}
                                  />

                                  <DetailItem
                                    label="Payment Method"
                                    value={paymentMethod}
                                  />

                                  <div>
                                    <p className="text-xs font-medium text-gray-500">
                                      Payment Status
                                    </p>

                                    <div className="mt-1">
                                      <StatusBadge
                                        styleMap={paymentStatusStyles}
                                        value={paymentStatus}
                                      />
                                    </div>
                                  </div>

                                  <DetailItem
                                    label="Full Delivery Address"
                                    value={delivery.address}
                                    className="sm:col-span-2 lg:col-span-3"
                                  />

                                  <DetailItem
                                    label="Delivery Instructions"
                                    value={
                                      delivery.instructions ||
                                      "No special instructions"
                                    }
                                    className="sm:col-span-2 lg:col-span-3"
                                  />
                                </div>

                                {!order.deliveryInfo && (
                                  <p className="mt-4 rounded-lg bg-amber-50 p-3 text-xs text-amber-700">
                                    Delivery information is not available
                                    for this order. This may be an older
                                    order created before delivery details
                                    were saved.
                                  </p>
                                )}
                              </div>

                              {/* COD Payment Confirmation */}
                              {paymentMethod === "cod" &&
                                paymentStatus === "pending" && (
                                  <div className="rounded-xl border border-amber-200 bg-white p-5 shadow-sm">
                                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                                      <div>
                                        <h4 className="font-semibold text-gray-900">
                                          Cash on Delivery Payment
                                        </h4>

                                        <p className="mt-1 text-sm text-gray-500">
                                          {currentStatus === "delivered"
                                            ? "This order has been delivered. Confirm payment only after receiving the cash."
                                            : "Payment confirmation will be available after the order is delivered."}
                                        </p>

                                        <p className="mt-2 text-sm font-semibold text-amber-700">
                                          Outstanding:{" "}
                                          {formatCurrency(
                                            order.totalAmount
                                          )}
                                        </p>
                                      </div>

                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleMarkCodPaid(order._id)
                                        }
                                        disabled={
                                          payingId === order._id ||
                                          currentStatus !== "delivered"
                                        }
                                        className="shrink-0 rounded-lg bg-gray-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-gray-700 disabled:cursor-not-allowed disabled:bg-gray-300"
                                      >
                                        {payingId === order._id
                                          ? "Updating..."
                                          : "✓ Mark as Paid"}
                                      </button>
                                    </div>
                                  </div>
                                )}

                              {/* Already Paid COD */}
                              {paymentMethod === "cod" &&
                                paymentStatus === "completed" && (
                                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                                    <p className="font-semibold text-emerald-800">
                                      ✓ COD Payment Completed
                                    </p>

                                    <p className="mt-1 text-sm text-emerald-700">
                                      This order has already been marked
                                      as paid.
                                    </p>
                                  </div>
                                )}

                              {/* Order Items */}
                              <div className="rounded-xl border border-gray-200 bg-white p-5">
                                <h4 className="mb-4 font-semibold text-gray-900">
                                  Order Items
                                </h4>

                                {order.items?.length > 0 ? (
                                  <div className="space-y-4">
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
                                          {formatCurrency(item.price)} ×{" "}
                                          {item.quantity}
                                        </p>

                                        <p className="text-sm font-semibold text-gray-900">
                                          {formatCurrency(
                                            item.totalPrice ??
                                              item.price * item.quantity
                                          )}
                                        </p>
                                      </div>
                                    ))}
                                  </div>
                                ) : (
                                  <p className="text-sm text-gray-500">
                                    No item details available.
                                  </p>
                                )}

                                <div className="mt-5 flex items-center justify-between border-t border-gray-200 pt-4">
                                  <span className="font-semibold text-gray-700">
                                    Order Total
                                  </span>

                                  <span className="font-bold text-gray-900">
                                    {formatCurrency(order.totalAmount)}
                                  </span>
                                </div>
                              </div>

                              {/* Order Status History */}
                              <div className="rounded-xl border border-gray-200 bg-white p-5">
                                <h4 className="mb-4 font-semibold text-gray-900">
                                  Order Status History
                                </h4>

                                {order.orderStatusHistory?.length > 0 ? (
                                  <div className="space-y-4">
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
                                              {formatDateTime(
                                                entry.changedAt
                                              )}
                                            </p>
                                          </div>
                                        </div>
                                      )
                                    )}
                                  </div>
                                ) : (
                                  <p className="text-sm text-gray-500">
                                    No status history recorded yet. New
                                    status changes will appear here.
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
