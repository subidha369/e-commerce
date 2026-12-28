
import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import {
  Package,
  Users,
  Wallet,
  AlertTriangle,
  Plus,
  Store,
  RefreshCw,
  ArrowRight,
  TrendingUp,
} from "lucide-react";

import { getProductImageUrl } from "../../utils/imageUrl";

const formatCurrency = (amount = 0) =>
  "रू " +
  new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

function Dashboard() {
  const [user, setUser] = useState(null);

  const [stats, setStats] = useState({
    totalProducts: 0,
    totalUsers: 0,
    totalCategories: 0,
    outOfStock: 0,
    lowStock: 0,
    totalValue: 0,
  });

  const [recentProducts, setRecentProducts] = useState([]);
  const [recentUsers, setRecentUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const fetchDashboardData = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const [userRes, statsRes] = await Promise.all([
        axios.get("/auth/me", { withCredentials: true }),
        axios.get("/products/admin/stats", { withCredentials: true }),
      ]);

      const data = statsRes.data;

      if (data.success === false) {
        throw new Error(data.message || "Failed to load dashboard.");
      }

      setUser(userRes.data.user || userRes.data);

      setStats({
        totalProducts: data.totalProducts || 0,
        totalUsers: data.totalUsers || 0,
        totalCategories: data.totalCategories || 0,
        outOfStock: data.outOfStock || 0,
        lowStock: data.lowStock || 0,
        totalValue: data.totalValue || 0,
      });

      setRecentProducts(data.recentProducts || []);
      setRecentUsers(data.recentUsers || []);
    } catch (err) {
      console.error("Dashboard fetch error:", err);

      const message =
        err.response?.data?.message ||
        err.message ||
        "Failed to load dashboard.";

      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-[#BE1E2D]" />
          <p className="mt-4 text-sm font-medium text-gray-500">
            Loading dashboard...
          </p>
        </div>
      </div>
    );
  }

  const statCards = [
    {
      label: "Total Products",
      value: stats.totalProducts,
      subtext: `${stats.totalCategories} categories`,
      icon: <Package size={21} strokeWidth={1.8} />,
      iconColor: "text-[#BE1E2D]",
      iconBg: "bg-[#BE1E2D]/10",
      accent: "border-l-[#BE1E2D]",
    },
    {
      label: "Total Users",
      value: stats.totalUsers,
      subtext: "Registered accounts",
      icon: <Users size={21} strokeWidth={1.8} />,
      iconColor: "text-gray-700",
      iconBg: "bg-gray-100",
      accent: "border-l-gray-500",
    },
    {
      label: "Inventory Value",
      value: formatCurrency(stats.totalValue),
      subtext: "Current stock value",
      icon: <Wallet size={21} strokeWidth={1.8} />,
      iconColor: "text-gray-700",
      iconBg: "bg-gray-100",
      accent: "border-l-gray-500",
    },
    {
      label: "Out of Stock",
      value: stats.outOfStock,
      subtext: stats.outOfStock > 0 ? "Needs attention" : "No stock issues",
      icon: <AlertTriangle size={21} strokeWidth={1.8} />,
      iconColor: "text-amber-600",
      iconBg: "bg-amber-50",
      accent: "border-l-amber-500",
    },
  ];

  const quickActions = [
    {
      title: "Add Product",
      description: "Create a new product listing",
      path: "/admin/add-product",
      icon: <Plus size={24} strokeWidth={1.8} />,
    },
    {
      title: "Manage Users",
      description: `${stats.totalUsers} registered users`,
      path: "/admin/users",
      icon: <Users size={24} strokeWidth={1.8} />,
    },
    {
      title: "View Store",
      description: "Visit your public storefront",
      path: "/",
      icon: <Store size={24} strokeWidth={1.8} />,
    },
  ];

  return (
    <div className="space-y-6">

      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-xl bg-gradient-to-r from-gray-900 to-gray-800 px-6 py-8 text-white shadow-sm sm:px-8 lg:py-10">
        <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full bg-blue-500/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 right-1/3 h-64 w-64 rounded-full bg-white/5 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div>
            <div className="mb-3 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              <span className="text-xs font-semibold uppercase tracking-[0.15em] text-gray-300">
                Admin Overview
              </span>
            </div>

            <h2 className="text-2xl font-bold sm:text-3xl">
              Welcome back, {user?.name?.split(" ")[0] || "Admin"}
            </h2>

            <p className="mt-2 text-sm text-gray-300">
              Here's what's happening with your store today.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-5 text-sm">
              <div className="flex items-center gap-2 text-gray-200">
                <Package size={16} className="text-blue-500" />
                {stats.totalProducts} Products
              </div>

              <div className="flex items-center gap-2 text-gray-200">
                <Users size={16} className="text-blue-500" />
                {stats.totalUsers} Users
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => fetchDashboardData(true)}
              disabled={refreshing}
              className="inline-flex items-center rounded-lg border border-gray-600 bg-gray-700 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-gray-600 disabled:opacity-60"
            >
              <RefreshCw
                size={16}
                className={`mr-2 ${refreshing ? "animate-spin" : ""}`}
              />
              {refreshing ? "Refreshing..." : "Refresh"}
            </button>

            <Link
              to="/admin/add-product"
              className="inline-flex items-center rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
            >
              <Plus size={17} className="mr-1.5" />
              Add Product
            </Link>
          </div>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-white p-4 shadow-sm">
          <AlertTriangle size={19} className="shrink-0 text-red-600" />
          <p className="text-sm font-medium text-gray-700">{error}</p>

          <button
            onClick={() => fetchDashboardData(true)}
            className="ml-auto rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-gray-700"
          >
            Retry
          </button>
        </div>
      )}

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((stat) => (
          <div
            key={stat.label}
            className={`rounded-xl border border-gray-200 border-l-4 ${stat.accent} bg-white p-5 shadow-sm transition hover:shadow-md`}
          >
            <div className="mb-4 flex items-center justify-between">
              <div className={`rounded-xl p-3 ${stat.iconBg} ${stat.iconColor}`}>
                {stat.icon}
              </div>

              <TrendingUp size={17} className="text-gray-300" />
            </div>

            <p className="mb-1 break-words text-2xl font-bold text-gray-900">
              {stat.value}
            </p>

            <p className="text-sm font-medium text-gray-600">
              {stat.label}
            </p>

            <p className="mt-2 text-xs text-gray-400">
              {stat.subtext}
            </p>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <section>
        <div className="mb-4">
          <h3 className="text-lg font-bold text-gray-900">
            Quick Actions
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            Frequently used management tools
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {quickActions.map((item) => (
            <Link
              key={item.title}
              to={item.path}
              className="group rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:border-gray-400 hover:shadow-md sm:p-6"
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-gray-100 text-gray-700 transition group-hover:bg-[#BE1E2D]/10 group-hover:text-[#BE1E2D]">
                {item.icon}
              </div>

              <h3 className="mb-1 text-base font-bold text-gray-900">
                {item.title}
              </h3>

              <p className="text-sm text-gray-500">
                {item.description}
              </p>

              <ArrowRight
                size={18}
                className="mt-4 text-gray-400 transition group-hover:translate-x-1 group-hover:text-[#BE1E2D]"
              />
            </Link>
          ))}
        </div>
      </section>

      {/* Recent Products and Users */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">

        {/* Recent Products */}
        <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-gray-900">
                Recent Products
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                {stats.totalProducts} products in your inventory
              </p>
            </div>

            <Link
              to="/admin/products"
              className="inline-flex items-center text-sm font-semibold text-[#BE1E2D] transition hover:text-[#a71927]"
            >
              View All <ArrowRight size={15} className="ml-1" />
            </Link>
          </div>

          {recentProducts.length > 0 ? (
            <div className="space-y-2">
              {recentProducts.map((product) => {
                const stock = Number(product.stock) || 0;

                const statusStyle =
                  stock === 0
                    ? "border-red-100 bg-red-50 text-red-600"
                    : stock <= 5
                      ? "border-amber-100 bg-amber-50 text-amber-700"
                      : "border-emerald-100 bg-emerald-50 text-emerald-700";

                const statusText =
                  stock === 0
                    ? "Out of stock"
                    : stock <= 5
                      ? "Low stock"
                      : "In stock";

                return (
                  <div
                    key={product._id}
                    className="flex items-center gap-3 rounded-lg p-3 transition hover:bg-gray-50"
                  >
                    <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-gray-200 bg-gray-100">
                      <img
                        src={getProductImageUrl(product.image)}
                        alt={product.name || "Product"}
                        onError={(e) => {
                          e.currentTarget.src =
                            "https://placehold.co/600x500/f7f7f7/999999?text=No+Image";
                        }}
                        className="h-full w-full object-cover"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-gray-900">
                        {product.name}
                      </p>
                      <p className="mt-1 truncate text-xs text-gray-500">
                        {product.category || "Uncategorized"}
                      </p>
                    </div>

                    <div className="shrink-0 text-right">
                      <p className="mb-1 text-sm font-bold text-gray-900">
                        {formatCurrency(product.price)}
                      </p>

                      <span className={`inline-block rounded-full border px-2 py-1 text-[11px] font-semibold ${statusStyle}`}>
                        {stock} · {statusText}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="py-10 text-center">
              <Package size={28} className="mx-auto mb-3 text-gray-400" />
              <p className="text-sm text-gray-500">No products yet</p>
            </div>
          )}
        </section>

        {/* Recent Users */}
        <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-gray-900">
                Recent Users
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                {stats.totalUsers} registered accounts
              </p>
            </div>

            <Link
              to="/admin/users"
              className="inline-flex items-center text-sm font-semibold text-[#BE1E2D] transition hover:text-[#a71927]"
            >
              View All <ArrowRight size={15} className="ml-1" />
            </Link>
          </div>

          {recentUsers.length > 0 ? (
            <div className="space-y-2">
              {recentUsers.map((customer) => (
                <div
                  key={customer._id}
                  className="flex items-center gap-3 rounded-lg p-3 transition hover:bg-gray-50"
                >
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                      customer.role === "admin"
                        ? "bg-[#BE1E2D]/10 text-[#BE1E2D]"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {customer.name?.charAt(0)?.toUpperCase() || "?"}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-gray-900">
                      {customer.name || "Unnamed user"}
                    </p>
                    <p className="mt-1 truncate text-xs text-gray-500">
                      {customer.email}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                      customer.role === "admin"
                        ? "bg-[#BE1E2D]/10 text-[#BE1E2D]"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {customer.role || "user"}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-10 text-center">
              <Users size={28} className="mx-auto mb-3 text-gray-400" />
              <p className="text-sm text-gray-500">No users yet</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default Dashboard;
