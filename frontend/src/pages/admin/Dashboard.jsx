
import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";

const formatCurrency = (amount = 0) =>
  "रू " +
  new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

function StatCard({ title, value, description, icon, accent = "red" }) {
  const accents = {
    red: "bg-red-50 text-[#BE1E2D]",
    blue: "bg-blue-50 text-blue-600",
    green: "bg-emerald-50 text-emerald-600",
    amber: "bg-amber-50 text-amber-600",
  };

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <h3 className="mt-3 text-2xl font-bold text-gray-900">
            {value}
          </h3>
          <p className="mt-2 text-xs text-gray-500">{description}</p>
        </div>

        <div className={`flex h-11 w-11 items-center justify-center rounded-xl text-xl ${accents[accent]}`}>
          {icon}
        </div>
      </div>
    </div>
  );
}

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
      if (isRefresh) setRefreshing(true);
      else setLoading(true);

      setError("");

      const [userRes, statsRes] = await Promise.all([
        axios.get("/auth/me", { withCredentials: true }),
        axios.get("/products/admin/stats", { withCredentials: true }),
      ]);

      const dashboardUser = userRes.data.user || userRes.data;
      const data = statsRes.data;

      if (data.success === false) {
        throw new Error(data.message || "Unable to load dashboard data");
      }

      setUser(dashboardUser);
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
      console.error("Dashboard error:", err);
      const message =
        err.response?.data?.message || "Failed to load dashboard data";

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

  const getInitials = (name = "") =>
    name
      .split(" ")
      .filter(Boolean)
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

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
            ADMINISTRATION
          </p>
          <h1 className="mt-1 text-2xl font-bold text-gray-900">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Welcome back, {user?.name || "Admin"}. Here's what's happening
            with your store.
          </p>
        </div>

        <button
          onClick={() => fetchDashboardData(true)}
          disabled={refreshing}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-60"
        >
          <span className={refreshing ? "animate-spin" : ""}>↻</span>
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {error && (
        <div className="flex flex-col justify-between gap-3 rounded-lg border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center">
          <p className="text-sm text-red-700">{error}</p>
          <button
            onClick={() => fetchDashboardData()}
            className="text-sm font-semibold text-[#BE1E2D] hover:underline"
          >
            Try again
          </button>
        </div>
      )}

      {/* Overview cards */}
      <section>
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-gray-900">
            Store overview
          </h2>
          <p className="text-sm text-gray-500">
            A quick summary of your store's current status.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Products"
            value={stats.totalProducts}
            description="Products in your store"
            icon="▣"
            accent="red"
          />
          <StatCard
            title="Total Customers"
            value={stats.totalUsers}
            description="Registered user accounts"
            icon="♙"
            accent="blue"
          />
          <StatCard
            title="Inventory Value"
            value={formatCurrency(stats.totalValue)}
            description="Current stock value (price × stock)"
            icon="◈"
            accent="green"
          />
          <StatCard
            title="Out of Stock"
            value={stats.outOfStock}
            description="Products with zero stock"
            icon="!"
            accent="amber"
          />
        </div>
      </section>

      {/* Inventory alerts */}
      <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-semibold text-gray-900">
              Inventory status
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Products that may need your attention.
            </p>
          </div>
          <Link
            to="/admin/products"
            className="text-sm font-semibold text-[#BE1E2D] hover:underline"
          >
            Manage products →
          </Link>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex items-center justify-between rounded-lg bg-amber-50 p-4">
            <div>
              <p className="text-sm font-medium text-amber-800">
                Low stock
              </p>
              <p className="mt-1 text-xs text-amber-700">
                1 to 5 units remaining
              </p>
            </div>
            <span className="text-2xl font-bold text-amber-700">
              {stats.lowStock}
            </span>
          </div>

          <div className="flex items-center justify-between rounded-lg bg-red-50 p-4">
            <div>
              <p className="text-sm font-medium text-red-800">
                Out of stock
              </p>
              <p className="mt-1 text-xs text-red-700">
                Products unavailable
              </p>
            </div>
            <span className="text-2xl font-bold text-red-700">
              {stats.outOfStock}
            </span>
          </div>
        </div>
      </section>

      {/* Recent products and users */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
            <div>
              <h2 className="font-semibold text-gray-900">
                Recent products
              </h2>
              <p className="mt-1 text-xs text-gray-500">
                Latest products added to your store
              </p>
            </div>
            <Link
              to="/admin/products"
              className="text-sm font-semibold text-[#BE1E2D] hover:underline"
            >
              View all
            </Link>
          </div>

          <div className="divide-y divide-gray-100">
            {recentProducts.length === 0 ? (
              <p className="p-6 text-center text-sm text-gray-500">
                No products available.
              </p>
            ) : (
              recentProducts.map((product) => (
                <div
                  key={product._id}
                  className="flex items-center gap-3 px-5 py-4"
                >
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
                      {product.name}
                    </p>
                    <p className="mt-1 truncate text-xs text-gray-500">
                      {product.category || "Uncategorized"}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-sm font-semibold text-gray-900">
                      {formatCurrency(product.price)}
                    </p>
                    <p
                      className={`mt-1 text-xs font-medium ${
                        product.stock === 0
                          ? "text-red-600"
                          : product.stock <= 5
                          ? "text-amber-600"
                          : "text-emerald-600"
                      }`}
                    >
                      {product.stock === 0
                        ? "Out of stock"
                        : `${product.stock} in stock`}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
            <div>
              <h2 className="font-semibold text-gray-900">
                Recent customers
              </h2>
              <p className="mt-1 text-xs text-gray-500">
                Latest registered accounts
              </p>
            </div>
            <Link
              to="/admin/users"
              className="text-sm font-semibold text-[#BE1E2D] hover:underline"
            >
              View all
            </Link>
          </div>

          <div className="divide-y divide-gray-100">
            {recentUsers.length === 0 ? (
              <p className="p-6 text-center text-sm text-gray-500">
                No customers available.
              </p>
            ) : (
              recentUsers.map((customer) => (
                <div
                  key={customer._id}
                  className="flex items-center gap-3 px-5 py-4"
                >
                  <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-red-50 text-sm font-bold text-[#BE1E2D]">
                    {getInitials(customer.name)}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-gray-900">
                      {customer.name || "Unnamed user"}
                    </p>
                    <p className="truncate text-xs text-gray-500">
                      {customer.email}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                      customer.role === "admin"
                        ? "bg-purple-50 text-purple-700"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {customer.role || "user"}
                  </span>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      {/* Quick links */}
      <section>
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-gray-900">
            Quick access
          </h2>
          <p className="text-sm text-gray-500">
            Go directly to the areas you manage most.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Products", detail: "Manage store products", path: "/admin/products" },
            { label: "Orders", detail: "Review customer orders", path: "/admin/orders" },
            { label: "Categories", detail: "Organize product categories", path: "/admin/categories" },
            { label: "Analytics", detail: "Review store performance", path: "/admin/analytics" },
          ].map((item) => (
            <Link
              key={item.label}
              to={item.path}
              className="group rounded-xl border border-gray-200 bg-white p-4 transition hover:border-[#BE1E2D] hover:shadow-sm"
            >
              <p className="font-semibold text-gray-900 group-hover:text-[#BE1E2D]">
                {item.label}
                <span className="ml-2">→</span>
              </p>
              <p className="mt-1 text-sm text-gray-500">{item.detail}</p>
            </Link>
          ))}
        </div>
      </section>

      <div className="text-right text-xs text-gray-400">
        Categories in store: {stats.totalCategories}
      </div>
    </div>
  );
}

export default Dashboard;
