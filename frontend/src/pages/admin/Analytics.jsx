
import { useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import {
  RefreshCw,
  Wallet,
  ShoppingBag,
  CheckCircle,
  TrendingUp,
  Users,
  XCircle,
  Package,
  CreditCard,
  Truck,
} from "lucide-react";

const formatCurrency = (amount = 0) =>
  "रू " +
  new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

const formatDate = (date) => {
  if (!date) return "";
  return new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
  });
};

function SummaryCard({ title, value, icon, iconBg, iconColor }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div className="mb-4 flex items-center justify-between">
        <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${iconBg} ${iconColor}`}>
          {icon}
        </div>
        <TrendingUp size={17} className="text-gray-300" />
      </div>

      <h3 className="break-words text-2xl font-bold text-gray-900">
        {value}
      </h3>
      <p className="mt-1 text-sm font-medium text-gray-600">{title}</p>
    </div>
  );
}

function BreakdownRow({ label, count, total, color = "bg-blue-500" }) {
  const percentage = total > 0 ? (count / total) * 100 : 0;

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3">
        <span className="text-sm capitalize text-gray-700">
          {(label || "Unknown").replaceAll("_", " ")}
        </span>
        <span className="text-sm font-semibold text-gray-900">
          {count} <span className="font-normal text-gray-400">({percentage.toFixed(0)}%)</span>
        </span>
      </div>

      <div className="h-2 overflow-hidden rounded-full bg-gray-100">
        <div
          className={`h-full rounded-full ${color}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

function Analytics() {
  const [period, setPeriod] = useState(30);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const fetchAnalytics = async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);

      setError("");

      const response = await axios.get(
        `/orders/admin/analytics?period=${period}`,
        { withCredentials: true }
      );

      if (response.data.success === false) {
        throw new Error(response.data.message || "Failed to load analytics.");
      }

      setAnalytics(response.data);
    } catch (err) {
      console.error("Analytics error:", err);

      const message =
        err.response?.data?.message ||
        err.message ||
        "Failed to load analytics.";

      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, [period]);

  const summary = analytics?.summary || {};
  const salesTrend = analytics?.salesTrend || [];
  const topProducts = analytics?.topProducts || [];
  const categorySales = analytics?.categorySales || [];
  const paymentBreakdown = analytics?.paymentBreakdown || [];
  const fulfillmentBreakdown = analytics?.fulfillmentBreakdown || [];
  const topCustomers = analytics?.topCustomers || [];

  const maxRevenue = Math.max(
    1,
    ...salesTrend.map((item) => Number(item.revenue) || 0)
  );

  const maxCategoryRevenue = Math.max(
    1,
    ...categorySales.map((item) => Number(item.revenue) || 0)
  );

  const paymentTotal = paymentBreakdown.reduce(
    (sum, item) => sum + (Number(item.count) || 0),
    0
  );

  const fulfillmentTotal = fulfillmentBreakdown.reduce(
    (sum, item) => sum + (Number(item.count) || 0),
    0
  );

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-blue-600" />
      </div>
    );
  }

  const summaryCards = [
    {
      title: "Paid Revenue",
      value: formatCurrency(summary.paidRevenue),
      icon: <Wallet size={21} />,
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-600",
    },
    {
      title: "Total Orders",
      value: summary.totalOrders || 0,
      icon: <ShoppingBag size={21} />,
      iconBg: "bg-blue-50",
      iconColor: "text-blue-600",
    },
    {
      title: "Paid Orders",
      value: summary.paidOrders || 0,
      icon: <CheckCircle size={21} />,
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-600",
    },
    {
      title: "Average Order",
      value: formatCurrency(summary.averageOrderValue),
      icon: <CreditCard size={21} />,
      iconBg: "bg-violet-50",
      iconColor: "text-violet-600",
    },
    {
      title: "New Customers",
      value: summary.newCustomers || 0,
      icon: <Users size={21} />,
      iconBg: "bg-blue-50",
      iconColor: "text-blue-600",
    },
    {
      title: "Cancelled Orders",
      value: summary.cancelledOrders || 0,
      icon: <XCircle size={21} />,
      iconBg: "bg-amber-50",
      iconColor: "text-amber-600",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.15em] text-blue-600">
            Business Overview
          </p>
          <h1 className="mt-1 text-2xl font-bold text-gray-900">
            Analytics
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={period}
            onChange={(e) => setPeriod(Number(e.target.value))}
            className="rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm font-medium text-gray-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          >
            <option value={7}>Last 7 days</option>
            <option value={30}>Last 30 days</option>
            <option value={90}>Last 90 days</option>
                     </select>

          <button
            onClick={() => fetchAnalytics(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-60"
          >
            <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
          <p className="text-sm text-red-700">{error}</p>
          <button
            onClick={() => fetchAnalytics(true)}
            className="shrink-0 text-sm font-semibold text-red-700 hover:underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Summary Cards */}
      <section>
        <h2 className="mb-4 text-lg font-bold text-gray-900">
          Performance Overview
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {summaryCards.map((card) => (
            <SummaryCard key={card.title} {...card} />
          ))}
        </div>
      </section>

      {/* Sales Trend */}
      <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5">
          <h2 className="text-lg font-bold text-gray-900">Sales Trend</h2>
          <p className="mt-1 text-sm text-gray-500">
            Daily revenue from completed payments
          </p>
        </div>

        {salesTrend.length === 0 ? (
          <div className="flex min-h-[180px] items-center justify-center text-sm text-gray-500">
            No sales available for this period.
          </div>
        ) : (
          <>
            <div className="flex h-56 items-end gap-2 overflow-x-auto border-b border-gray-200 pb-2">
              {salesTrend.map((item) => {
                const revenue = Number(item.revenue) || 0;
                const height = Math.max(4, (revenue / maxRevenue) * 100);

                return (
                  <div
                    key={item._id}
                    className="group flex h-full min-w-[28px] flex-1 flex-col items-center justify-end"
                    title={`${formatDate(item._id)}: ${formatCurrency(revenue)}`}
                  >
                    <div
                      className="w-full max-w-10 rounded-t-md bg-blue-500 transition hover:bg-blue-700"
                      style={{ height: `${height}%` }}
                    />
                  </div>
                );
              })}
            </div>

            <div className="mt-2 flex gap-2 overflow-x-auto">
              {salesTrend.map((item) => (
                <div
                  key={`${item._id}-label`}
                  className="min-w-[28px] flex-1 text-center text-[10px] text-gray-500"
                >
                  {formatDate(item._id)}
                </div>
              ))}
            </div>
          </>
        )}
      </section>

      {/* Products and Categories */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        {/* Top Products */}
        <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-lg font-bold text-gray-900">
            Top-Selling Products
          </h2>

          {topProducts.length === 0 ? (
            <p className="py-10 text-center text-sm text-gray-500">
              No product sales available.
            </p>
          ) : (
            <div className="mt-5 space-y-3">
              {topProducts.map((product, index) => (
                <div
                  key={product._id || index}
                  className="flex items-center gap-3 rounded-lg p-2 transition hover:bg-gray-50"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gray-100 text-xs font-bold text-gray-600">
                    {index + 1}
                  </span>

                  <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-gray-100">
                    {product.image ? (
                      <img
                        src={product.image}
                        alt={product.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-gray-400">
                        <Package size={21} />
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-gray-900">
                      {product.name || "Product"}
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      {product.unitsSold || 0} units sold
                    </p>
                  </div>

                  <p className="shrink-0 text-sm font-semibold text-gray-900">
                    {formatCurrency(product.revenue)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Category Sales */}
        <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-lg font-bold text-gray-900">Category Sales</h2>

          {categorySales.length === 0 ? (
            <p className="py-10 text-center text-sm text-gray-500">
              No category sales available.
            </p>
          ) : (
            <div className="mt-5 space-y-5">
              {categorySales.map((category) => {
                const percentage =
                  ((Number(category.revenue) || 0) / maxCategoryRevenue) * 100;

                return (
                  <div key={category._id}>
                    <div className="mb-2 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-gray-800">
                          {category._id || "Uncategorized"}
                        </p>
                        <p className="text-xs text-gray-500">
                          {category.unitsSold || 0} units sold
                        </p>
                      </div>

                      <p className="shrink-0 text-sm font-semibold text-gray-900">
                        {formatCurrency(category.revenue)}
                      </p>
                    </div>

                    <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                      <div
                        className="h-full rounded-full bg-violet-500"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Payment and Fulfillment */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex items-center gap-2">
            <CreditCard size={19} className="text-emerald-600" />
            <h2 className="text-lg font-bold text-gray-900">
              Payment Performance
            </h2>
          </div>

          {paymentBreakdown.length === 0 ? (
            <p className="py-8 text-center text-sm text-gray-500">
              No payment data available.
            </p>
          ) : (
            <div className="space-y-5">
              {paymentBreakdown.map((item) => (
                <BreakdownRow
                  key={item._id}
                  label={item._id}
                  count={item.count}
                  total={paymentTotal}
                  color={
                    item._id === "completed"
                      ? "bg-emerald-500"
                      : item._id === "failed"
                        ? "bg-red-500"
                        : "bg-amber-500"
                  }
                />
              ))}
            </div>
          )}
        </section>

        <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex items-center gap-2">
            <Truck size={19} className="text-blue-600" />
            <h2 className="text-lg font-bold text-gray-900">
              Order Fulfillment
            </h2>
          </div>

          {fulfillmentBreakdown.length === 0 ? (
            <p className="py-8 text-center text-sm text-gray-500">
              No fulfillment data available.
            </p>
          ) : (
            <div className="space-y-5">
              {fulfillmentBreakdown.map((item) => (
                <BreakdownRow
                  key={item._id}
                  label={item._id}
                  count={item.count}
                  total={fulfillmentTotal}
                  color={
                    item._id === "delivered"
                      ? "bg-emerald-500"
                      : item._id === "cancelled"
                        ? "bg-red-500"
                        : item._id === "processing"
                          ? "bg-blue-500"
                          : "bg-amber-500"
                  }
                />
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Top Customers */}
      <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-100 px-5 py-4">
          <h2 className="text-lg font-bold text-gray-900">Top Customers</h2>
        </div>

        {topCustomers.length === 0 ? (
          <p className="p-10 text-center text-sm text-gray-500">
            No customer purchase data available.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[550px] text-left">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">Customer</th>
                  <th className="px-5 py-3 font-semibold">Orders</th>
                  <th className="px-5 py-3 font-semibold">Total Spent</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {topCustomers.map((customer, index) => (
                  <tr key={customer._id || index} className="hover:bg-gray-50">
                    <td className="px-5 py-4">
                      <p className="text-sm font-semibold text-gray-900">
                        {customer.name || "Unknown customer"}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        {customer.email || ""}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-700">
                      {customer.orderCount || 0}
                    </td>

                    <td className="px-5 py-4 text-sm font-semibold text-gray-900">
                      {formatCurrency(customer.totalSpent)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default Analytics;
