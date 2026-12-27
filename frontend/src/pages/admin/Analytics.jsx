
import { useCallback, useEffect, useState } from "react";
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
  Banknote,
  Clock3,
  CalendarDays,
  Activity,
  ArrowUpRight,
  ChartNoAxesCombined,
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

function SectionHeading({ eyebrow, title, description, icon: Icon }) {
  return (
    <div className="mb-5 flex items-start gap-3">
      {Icon && (
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-gray-700">
          <Icon size={19} />
        </div>
      )}

      <div>
        {eyebrow && (
          <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
            {eyebrow}
          </p>
        )}
        <h2 className="text-lg font-bold text-gray-900">{title}</h2>
        {description && (
          <p className="mt-1 text-sm text-gray-500">{description}</p>
        )}
      </div>
    </div>
  );
}

function SummaryCard({ title, value, icon: Icon, color = "blue", subtitle }) {
  const colors = {
    blue: "bg-blue-50 text-blue-600",
    green: "bg-emerald-50 text-emerald-600",
    violet: "bg-violet-50 text-violet-600",
    amber: "bg-amber-50 text-amber-600",
    red: "bg-red-50 text-red-600",
    gray: "bg-gray-100 text-gray-700",
  };

  return (
    <div className="group rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-gray-300 hover:shadow-md">
      <div className="flex items-center justify-between">
        <div
          className={`flex h-11 w-11 items-center justify-center rounded-xl ${
            colors[color] || colors.blue
          }`}
        >
          <Icon size={21} />
        </div>

        <ArrowUpRight
          size={18}
          className="text-gray-300 transition group-hover:text-gray-500"
        />
      </div>

      <p className="mt-4 break-words text-2xl font-bold tracking-tight text-gray-900">
        {value}
      </p>

      <p className="mt-1 text-sm font-medium text-gray-600">{title}</p>

      {subtitle && (
        <p className="mt-2 text-xs text-gray-400">{subtitle}</p>
      )}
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
          {count}{" "}
          <span className="font-normal text-gray-400">
            ({percentage.toFixed(0)}%)
          </span>
        </span>
      </div>

      <div className="h-2 overflow-hidden rounded-full bg-gray-100">
        <div
          className={`h-full rounded-full transition-all duration-500 ${color}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

function EmptyState({ message }) {
  return (
    <div className="flex min-h-[150px] flex-col items-center justify-center text-center">
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-gray-100 text-gray-400">
        <ChartNoAxesCombined size={21} />
      </div>
      <p className="text-sm text-gray-500">{message}</p>
    </div>
  );
}

function Analytics() {
  const [period, setPeriod] = useState(30);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const fetchAnalytics = useCallback(
    async (isRefresh = false) => {
      try {
        if (isRefresh) setRefreshing(true);
        else setLoading(true);

        setError("");

        const response = await axios.get(
          `/orders/admin/analytics?period=${period}`,
          { withCredentials: true }
        );

        if (response.data.success === false) {
          throw new Error(
            response.data.message || "Failed to load analytics."
          );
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
    },
    [period]
  );

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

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

  const collectionCards = [
    {
      title: "Today's Collection",
      value: formatCurrency(summary.todayCollection),
      subtitle: `${summary.todayCollectedOrders || 0} paid orders today`,
      icon: Banknote,
      color: "green",
    },
    {
      title: "Last 7 Days Collection",
      value: formatCurrency(summary.last7DaysCollection),
      subtitle: `${summary.last7DaysCollectedOrders || 0} paid orders`,
      icon: CalendarDays,
      color: "blue",
    },
    {
      title: "Pending Collection",
      value: formatCurrency(summary.pendingCollection),
      subtitle: `${summary.pendingPaymentOrders || 0} unpaid orders`,
      icon: Clock3,
      color: "amber",
    },
    {
      title: "Today's Order Value",
      value: formatCurrency(summary.todaySales),
      subtitle: `${summary.todayOrders || 0} orders placed today`,
      icon: ShoppingBag,
      color: "violet",
    },
  ];

  const summaryCards = [
    {
      title: "Paid Revenue",
      value: formatCurrency(summary.paidRevenue),
      icon: Wallet,
      color: "green",
    },
    {
      title: "Total Orders",
      value: summary.totalOrders || 0,
      icon: ShoppingBag,
      color: "blue",
    },
    {
      title: "Paid Orders",
      value: summary.paidOrders || 0,
      icon: CheckCircle,
      color: "green",
    },
    {
      title: "Average Order",
      value: formatCurrency(summary.averageOrderValue),
      icon: CreditCard,
      color: "violet",
    },
    {
      title: "New Customers",
      value: summary.newCustomers || 0,
      icon: Users,
      color: "blue",
    },
    {
      title: "Cancelled Orders",
      value: summary.cancelledOrders || 0,
      icon: XCircle,
      color: "red",
    },
  ];

  if (loading) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-3">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-gray-800" />
        <p className="text-sm text-gray-500">Loading business analytics...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-8">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:p-6">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <p className="text-xs font-semibold uppercase tracking-[0.15em] text-gray-500">
              GadgetHub Business Dashboard
            </p>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
            Analytics Overview
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Monitor collections, sales, orders and customer performance.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={period}
            onChange={(e) => setPeriod(Number(e.target.value))}
            className="rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 outline-none transition focus:border-gray-500 focus:ring-2 focus:ring-gray-100"
            aria-label="Select analytics period"
          >
            <option value={7}>Last 7 days</option>
            <option value={30}>Last 30 days</option>
            <option value={90}>Last 90 days</option>
            <option value={365}>Last 365 days</option>
          </select>

          <button
            onClick={() => fetchAnalytics(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-2 rounded-xl bg-gray-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw
              size={16}
              className={refreshing ? "animate-spin" : ""}
            />
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="flex flex-col justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center">
          <p className="text-sm text-red-700">{error}</p>

          <button
            onClick={() => fetchAnalytics(true)}
            disabled={refreshing}
            className="shrink-0 text-sm font-semibold text-red-700 hover:underline"
          >
            Try again
          </button>
        </div>
      )}

      {/* Collection Overview */}
      <section>
        <SectionHeading
          eyebrow="Money and payments"
          title="Collection Overview"
          description="Track the money received and payments still waiting to be collected."
          icon={Wallet}
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {collectionCards.map((card) => (
            <SummaryCard key={card.title} {...card} />
          ))}
        </div>
      </section>

      {/* Business Performance */}
      <section>
        <SectionHeading
          eyebrow="Store performance"
          title="Performance Overview"
          description="A summary of your store's overall performance."
          icon={Activity}
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {summaryCards.map((card) => (
            <SummaryCard key={card.title} {...card} />
          ))}
        </div>
      </section>

      {/* Sales Trend */}
      <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                <TrendingUp size={19} />
              </div>
              <h2 className="text-lg font-bold text-gray-900">
                Sales Trend
              </h2>
            </div>

            <p className="mt-2 text-sm text-gray-500">
              Daily revenue from completed payments during the selected period.
            </p>
          </div>

          <div className="rounded-lg bg-gray-50 px-3 py-2 text-xs font-medium text-gray-500">
            Last {period} days
          </div>
        </div>

        {salesTrend.length === 0 ? (
          <EmptyState message="No completed payment data available for this period." />
        ) : (
          <>
            <div className="flex h-56 items-end gap-2 overflow-x-auto border-b border-gray-200 pb-2">
              {salesTrend.map((item) => {
                const revenue = Number(item.revenue) || 0;
                const height = Math.max(3, (revenue / maxRevenue) * 100);

                return (
                  <div
                    key={item._id}
                    className="group flex h-full min-w-[28px] flex-1 flex-col items-center justify-end"
                    title={`${formatDate(item._id)}: ${formatCurrency(revenue)}`}
                  >
                    <div className="mb-1 hidden text-[10px] font-medium text-gray-500 group-hover:block">
                      {revenue > 0 ? formatCurrency(revenue) : ""}
                    </div>

                    <div
                      className="w-full max-w-10 rounded-t-md bg-blue-500 transition-all duration-300 group-hover:bg-blue-700"
                      style={{ height: `${height}%` }}
                    />
                  </div>
                );
              })}
            </div>

            <div className="mt-3 flex gap-2 overflow-x-auto">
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
        <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
          <SectionHeading
            title="Top-Selling Products"
            description="Products generating the most sales."
            icon={Package}
          />

          {topProducts.length === 0 ? (
            <EmptyState message="No product sales available for this period." />
          ) : (
            <div className="space-y-2">
              {topProducts.map((product, index) => (
                <div
                  key={product._id || index}
                  className="flex items-center gap-3 rounded-xl p-3 transition hover:bg-gray-50"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gray-100 text-xs font-bold text-gray-600">
                    {index + 1}
                  </span>

                  <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-gray-100">
                    {product.image ? (
                      <img
                        src={product.image}
                        alt={product.name || "Product"}
                        className="h-full w-full object-cover"
                        loading="lazy"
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
        <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
          <SectionHeading
            title="Category Sales"
            description="Revenue generated by each product category."
            icon={ChartNoAxesCombined}
          />

          {categorySales.length === 0 ? (
            <EmptyState message="No category sales available for this period." />
          ) : (
            <div className="space-y-6">
              {categorySales.map((category) => {
                const revenue = Number(category.revenue) || 0;
                const percentage = (revenue / maxCategoryRevenue) * 100;

                return (
                  <div key={category._id}>
                    <div className="mb-2 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-gray-800">
                          {category._id || "Uncategorized"}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          {category.unitsSold || 0} units sold
                        </p>
                      </div>

                      <p className="shrink-0 text-sm font-semibold text-gray-900">
                        {formatCurrency(revenue)}
                      </p>
                    </div>

                    <div className="h-2.5 overflow-hidden rounded-full bg-gray-100">
                      <div
                        className="h-full rounded-full bg-violet-500 transition-all duration-500"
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
        {/* Payment Performance */}
        <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
          <SectionHeading
            title="Payment Performance"
            description="Breakdown of payment statuses."
            icon={CreditCard}
          />

          {paymentBreakdown.length === 0 ? (
            <EmptyState message="No payment data available." />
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

        {/* Order Fulfillment */}
        <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
          <SectionHeading
            title="Order Fulfillment"
            description="Track the progress of customer orders."
            icon={Truck}
          />

          {fulfillmentBreakdown.length === 0 ? (
            <EmptyState message="No fulfillment data available." />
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
      <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-100 px-5 py-5 sm:px-6">
          <SectionHeading
            title="Top Customers"
            description="Customers ranked by their total completed purchases."
            icon={Users}
          />
        </div>

        {topCustomers.length === 0 ? (
          <EmptyState message="No customer purchase data available." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[550px] text-left">
              <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-5 py-4 font-semibold sm:px-6">
                    Customer
                  </th>
                  <th className="px-5 py-4 font-semibold">Orders</th>
                  <th className="px-5 py-4 font-semibold">Total Spent</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {topCustomers.map((customer, index) => (
                  <tr
                    key={customer._id || index}
                    className="transition hover:bg-gray-50"
                  >
                    <td className="px-5 py-4 sm:px-6">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gray-100 text-sm font-bold text-gray-600">
                          {(customer.name || "U").charAt(0).toUpperCase()}
                        </div>

                        <div>
                          <p className="text-sm font-semibold text-gray-900">
                            {customer.name || "Unknown customer"}
                          </p>
                          <p className="mt-1 text-xs text-gray-500">
                            {customer.email || ""}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-700">
                      {customer.orderCount || 0}
                    </td>

                    <td className="px-5 py-4 text-sm font-bold text-gray-900">
                      {formatCurrency(customer.totalSpent)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Footer Note */}
      <div className="flex items-start gap-2 rounded-xl border border-gray-200 bg-gray-50 p-4">
        <Activity size={17} className="mt-0.5 shrink-0 text-gray-500" />
        <p className="text-xs leading-relaxed text-gray-500">
          Collection figures are based on completed payments. Pending
          collection represents orders awaiting payment. Today's order value
          represents orders placed today and is not necessarily money already
          received.
        </p>
      </div>
    </div>
  );
}

export default Analytics;
