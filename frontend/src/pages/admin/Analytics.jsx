
import { useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";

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

function SummaryCard({ title, value, note, icon }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <h3 className="mt-3 text-2xl font-bold text-gray-900">
            {value}
          </h3>
          <p className="mt-2 text-xs text-gray-500">{note}</p>
        </div>
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-xl text-[#BE1E2D]">
          {icon}
        </div>
      </div>
    </div>
  );
}

function BreakdownRow({ label, count, total, color = "bg-[#BE1E2D]" }) {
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

      if (!response.data.success) {
        throw new Error(
          response.data.message || "Failed to load analytics"
        );
      }

      setAnalytics(response.data);
    } catch (err) {
      console.error("Analytics error:", err);

      const message =
        err.response?.data?.message || err.message || "Failed to load analytics";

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

  const paymentTotal = paymentBreakdown.reduce(
    (sum, item) => sum + (item.count || 0),
    0
  );

  const fulfillmentTotal = fulfillmentBreakdown.reduce(
    (sum, item) => sum + (item.count || 0),
    0
  );

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-[#BE1E2D]" />
      </div>
    );
  }

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-[#BE1E2D]">
            BUSINESS PERFORMANCE
          </p>
          <h1 className="mt-1 text-2xl font-bold text-gray-900">
            Analytics
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Track sales, products, customers, and order performance.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={period}
            onChange={(e) => setPeriod(Number(e.target.value))}
            className="rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm font-medium text-gray-700 outline-none focus:border-[#BE1E2D]"
          >
            <option value={7}>Last 7 days</option>
            <option value={30}>Last 30 days</option>
            <option value={90}>Last 90 days</option>
            <option value={365}>Last 365 days</option>
          </select>

          <button
            onClick={() => fetchAnalytics(true)}
            disabled={refreshing}
            className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-60"
          >
            {refreshing ? "Refreshing..." : "↻ Refresh"}
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
          <button
            onClick={() => fetchAnalytics()}
            className="ml-3 font-semibold underline"
          >
            Try again
          </button>
        </div>
      )}

      {/* Summary cards */}
      <section>
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-gray-900">
            Performance overview
          </h2>
          <p className="text-sm text-gray-500">
            Figures for the selected period.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <SummaryCard
            title="Paid Revenue"
            value={formatCurrency(summary.paidRevenue)}
            note="From completed payments"
            icon="रू"
          />
          <SummaryCard
            title="Total Orders"
            value={summary.totalOrders || 0}
            note="All orders in this period"
            icon="▤"
          />
          <SummaryCard
            title="Paid Orders"
            value={summary.paidOrders || 0}
            note="Successfully completed payments"
            icon="✓"
          />
          <SummaryCard
            title="Average Order Value"
            value={formatCurrency(summary.averageOrderValue)}
            note="Paid revenue divided by paid orders"
            icon="◈"
          />
          <SummaryCard
            title="New Customers"
            value={summary.newCustomers || 0}
            note="Newly registered customer accounts"
            icon="♙"
          />
          <SummaryCard
            title="Cancelled Orders"
            value={summary.cancelledOrders || 0}
            note="Orders with cancelled fulfillment status"
            icon="!"
          />
        </div>
      </section>

      {/* Sales trend */}
      <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="mb-5">
          <h2 className="font-semibold text-gray-900">Sales trend</h2>
          <p className="mt-1 text-sm text-gray-500">
            Daily revenue from completed payments.
          </p>
        </div>

        {salesTrend.length === 0 ? (
          <div className="flex min-h-[180px] items-center justify-center text-sm text-gray-500">
            No completed sales in this period.
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex h-56 items-end gap-2 overflow-x-auto border-b border-gray-200 pb-2">
              {salesTrend.map((item) => {
                const revenue = Number(item.revenue) || 0;
                const height = Math.max(
                  4,
                  (revenue / maxRevenue) * 100
                );

                return (
                  <div
                    key={item._id}
                    className="group flex h-full min-w-[28px] flex-1 flex-col items-center justify-end"
                    title={`${formatDate(item._id)}: ${formatCurrency(revenue)}`}
                  >
                    <div className="mb-2 hidden text-center text-[10px] text-gray-500 group-hover:block">
                      {formatCurrency(revenue)}
                    </div>
                    <div
                      className="w-full max-w-10 rounded-t-md bg-[#BE1E2D] transition hover:bg-red-700"
                      style={{ height: `${height}%` }}
                    />
                  </div>
                );
              })}
            </div>

            <div className="flex gap-2 overflow-x-auto">
              {salesTrend.map((item) => (
                <div
                  key={`${item._id}-label`}
                  className="min-w-[28px] flex-1 text-center text-[10px] text-gray-500"
                >
                  {formatDate(item._id)}
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Products and categories */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="mb-5">
            <h2 className="font-semibold text-gray-900">
              Top-selling products
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Ranked by revenue from completed payments.
            </p>
          </div>

          {topProducts.length === 0 ? (
            <p className="py-10 text-center text-sm text-gray-500">
              No product sales available.
            </p>
          ) : (
            <div className="space-y-4">
              {topProducts.map((product, index) => (
                <div
                  key={product._id || index}
                  className="flex items-center gap-3"
                >
                  <span className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-gray-100 text-xs font-bold text-gray-600">
                    {index + 1}
                  </span>

                  <div className="h-12 w-12 flex-shrink-0 overflow-hidden rounded-lg bg-gray-100">
                    {product.image ? (
                      <img
                        src={product.image}
                        alt={product.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-gray-400">
                        ▣
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-gray-900">
                      {product.name || "Product"}
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      {product.unitsSold || 0} unit(s) sold
                    </p>
                  </div>

                  <p className="text-sm font-semibold text-gray-900">
                    {formatCurrency(product.revenue)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="mb-5">
            <h2 className="font-semibold text-gray-900">
              Category sales
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Revenue grouped by current product category.
            </p>
          </div>

          {categorySales.length === 0 ? (
            <p className="py-10 text-center text-sm text-gray-500">
              No category sales available.
            </p>
          ) : (
            <div className="space-y-5">
              {categorySales.map((category) => {
                const maxCategoryRevenue = Math.max(
                  1,
                  ...categorySales.map((item) => item.revenue || 0)
                );

                const percentage =
                  ((category.revenue || 0) / maxCategoryRevenue) * 100;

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
                      <p className="whitespace-nowrap text-sm font-semibold text-gray-900">
                        {formatCurrency(category.revenue)}
                      </p>
                    </div>

                    <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                      <div
                        className="h-full rounded-full bg-[#BE1E2D]"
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

      {/* Payment and fulfillment */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="mb-5">
            <h2 className="font-semibold text-gray-900">
              Payment performance
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Payment status of orders in the selected period.
            </p>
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

        <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="mb-5">
            <h2 className="font-semibold text-gray-900">
              Order fulfillment
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Current fulfillment status of orders in this period.
            </p>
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

      {/* Top customers */}
      <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-100 px-5 py-4">
          <h2 className="font-semibold text-gray-900">Top customers</h2>
          <p className="mt-1 text-sm text-gray-500">
            Ranked by spending on completed payments.
          </p>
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
                  <th className="px-5 py-3 font-semibold">Total spent</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {topCustomers.map((customer, index) => (
                  <tr key={customer._id || index}>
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

      <p className="text-xs leading-5 text-gray-600">
        Revenue includes orders with completed payment status. Refunds are not
        deducted because the current order model does not contain refund
        records. Category sales use each product's current category.
      </p>
    </div>
  );
}

export default Analytics;
