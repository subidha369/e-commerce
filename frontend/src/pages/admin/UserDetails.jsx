
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import axios from "axios";

const formatNPR = (amount) =>
  new Intl.NumberFormat("en-NP", {
    style: "currency",
    currency: "NPR",
    maximumFractionDigits: 0,
  }).format(amount || 0);

const formatDate = (date) => {
  if (!date) return "N/A";

  return new Date(date).toLocaleDateString("en-NP", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const statusStyle = {
  pending: "bg-amber-50 text-amber-700",
  processing: "bg-blue-50 text-blue-700",
  delivered: "bg-green-50 text-green-700",
  cancelled: "bg-red-50 text-red-700",
  completed: "bg-green-50 text-green-700",
  failed: "bg-red-50 text-red-700",
};

const Status = ({ value }) => (
  <span
    className={`inline-flex rounded-full px-3 py-1 text-xs font-medium capitalize ${
      statusStyle[value] || "bg-gray-100 text-gray-600"
    }`}
  >
    {value || "Unknown"}
  </span>
);

export default function UserDetails() {
  const { id } = useParams();

  const [user, setUser] = useState(null);
  const [summary, setSummary] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchUserDetails = async () => {
      try {
        setLoading(true);
        setError("");

        const res = await axios.get(
          `/auth/users/${id}/details`,
          { withCredentials: true }
        );

        setUser(res.data.user);
        setSummary(res.data.summary);
        setOrders(res.data.orders || []);
      } catch (err) {
        console.error("Failed to fetch customer details:", err);

        setError(
          err.response?.data?.message ||
          "Failed to load customer information."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchUserDetails();
  }, [id]);

  if (loading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-gray-800" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-4">
        <Link
          to="/admin/users"
          className="text-sm text-gray-600 hover:text-black"
        >
          ← Back to Customers
        </Link>

        <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
          {error}
        </div>
      </div>
    );
  }

  if (!user || !summary) return null;

  const initial = user.name?.trim()?.charAt(0)?.toUpperCase() || "?";

  return (
    <div className="space-y-6">
      {/* Back navigation */}
      <Link
        to="/admin/users"
        className="inline-flex items-center gap-2 text-sm text-gray-500 transition hover:text-black"
      >
        <span>←</span>
        Back to Customers
      </Link>

      {/* Customer profile */}
      <section className="rounded-xl border border-gray-200 bg-white p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-gray-200 bg-gray-100 text-2xl font-semibold text-gray-700">
            {initial}
          </div>

          <div className="min-w-0">
            <h1 className="text-xl font-semibold text-gray-900">
              {user.name || "Unnamed Customer"}
            </h1>

            <p className="mt-1 break-all text-sm text-gray-500">
              {user.email}
            </p>

            <p className="mt-1 text-sm text-gray-500">
              Customer since {formatDate(user.createdAt)}
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-4 border-t border-gray-100 pt-5 sm:grid-cols-2">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
              Contact Number
            </p>
            <p className="mt-1 text-sm font-medium text-gray-800">
              {user.contactNumber || "Not provided"}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
              Email Address
            </p>
            <p className="mt-1 break-all text-sm font-medium text-gray-800">
              {user.email}
            </p>
          </div>
        </div>
      </section>

      {/* Purchase summary */}
      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Total Orders</p>
          <p className="mt-2 text-2xl font-semibold text-gray-900">
            {summary.totalOrders}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Paid Orders</p>
          <p className="mt-2 text-2xl font-semibold text-gray-900">
            {summary.paidOrders}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Total Spending</p>
          <p className="mt-2 text-2xl font-semibold text-gray-900">
            {formatNPR(summary.totalSpent)}
          </p>
          <p className="mt-1 text-xs text-gray-400">
            Completed payments only
          </p>
        </div>
      </section>

      {/* Purchase history */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Purchase History
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Previous orders placed by this customer
            </p>
          </div>

          <span className="text-sm text-gray-500">
            {orders.length} orders
          </span>
        </div>

        {orders.length === 0 ? (
          <div className="rounded-xl border border-gray-200 bg-white p-10 text-center">
            <p className="font-medium text-gray-700">
              No purchases yet
            </p>
            <p className="mt-1 text-sm text-gray-400">
              This customer has not placed any orders.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {orders.map((order) => (
              <details
                key={order._id}
                className="group overflow-hidden rounded-xl border border-gray-200 bg-white"
              >
                <summary className="flex cursor-pointer list-none flex-col gap-4 p-5 transition hover:bg-gray-50 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="break-all text-sm font-semibold text-gray-900">
                      Order #{order.purchaseOrderId || order._id}
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      {formatDate(order.createdAt)} ·{" "}
                      {order.items?.length || 0} items
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <p className="text-sm font-semibold text-gray-900">
                      {formatNPR(order.totalAmount)}
                    </p>

                    <Status value={order.orderStatus} />

                    <span className="text-gray-400 transition group-open:rotate-180">
                      ↓
                    </span>
                  </div>
                </summary>

                <div className="border-t border-gray-100 p-5">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <p className="text-xs text-gray-400">
                        Payment Status
                      </p>
                      <div className="mt-2">
                        <Status value={order.status} />
                      </div>
                    </div>

                    <div>
                      <p className="text-xs text-gray-400">
                        Delivery Status
                      </p>
                      <div className="mt-2">
                        <Status value={order.orderStatus} />
                      </div>
                    </div>

                    <div>
                      <p className="text-xs text-gray-400">
                        Payment Method
                      </p>
                      <p className="mt-1 text-sm capitalize text-gray-800">
                        {order.paymentMethod || "N/A"}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-400">
                        Transaction ID
                      </p>
                      <p className="mt-1 break-all text-sm text-gray-800">
                        {order.transactionId || "Not available"}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 border-t border-gray-100 pt-4">
                    <h3 className="mb-3 text-sm font-semibold text-gray-800">
                      Ordered Products
                    </h3>

                    <div className="space-y-3">
                      {order.items?.map((item, index) => (
                        <div
                          key={item._id || index}
                          className="flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-gray-800">
                              {item.name}
                            </p>
                            <p className="text-xs text-gray-500">
                              Quantity: {item.quantity}
                            </p>
                          </div>

                          <p className="shrink-0 text-sm font-medium text-gray-700">
                            {formatNPR(
                              item.totalPrice ??
                              item.price * item.quantity
                            )}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {order.orderStatusHistory?.length > 0 && (
                    <div className="mt-5 border-t border-gray-100 pt-4">
                      <h3 className="mb-3 text-sm font-semibold text-gray-800">
                        Delivery Status History
                      </h3>

                      <div className="space-y-3">
                        {order.orderStatusHistory.map((history, index) => (
                          <div
                            key={index}
                            className="flex items-center justify-between gap-3 text-sm"
                          >
                            <Status value={history.status} />
                            <span className="text-xs text-gray-400">
                              {formatDate(history.changedAt)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </details>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
