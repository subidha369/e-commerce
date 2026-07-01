import { useState, useEffect } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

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
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch current user
      const userRes = await axios.get("/auth/me", { withCredentials: true });
      setUser(userRes.data.user || userRes.data);

      // ✅ NEW: Fetch dashboard stats only (counts + 2 recent items)
      const statsRes = await axios.get("/products/admin/stats", { 
        withCredentials: true 
      });
      
      const data = statsRes.data;
      
      // Set stats from backend
      setStats({
        totalProducts: data.totalProducts || 0,
        totalUsers: data.totalUsers || 0,
        totalCategories: data.totalCategories || 0,
        outOfStock: data.outOfStock || 0,
        lowStock: data.lowStock || 0,
        totalValue: data.totalValue || 0,
      });

      // Set recent items for preview cards
      setRecentProducts(data.recentProducts || []);
      setRecentUsers(data.recentUsers || []);

    } catch (err) {
      console.error("Dashboard fetch error:", err);
      setError("Failed to load dashboard. Please check connection.");
    } finally {
      setLoading(false);
    }
  };

  // CHANGE TO:
const formatCurrency = (amount) => {
  return "रू" + new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-14 w-14 border-4 border-red-200 border-t-red-600 mx-auto mb-4"></div>
          <p className="text-gray-500 font-medium">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden bg-gradient-to-br from-red-600 via-red-700 to-red-900 rounded-2xl p-6 lg:p-8 text-white shadow-xl shadow-red-600/10">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/4"></div>
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/4"></div>

        <div className="relative flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          <div>
            <h2 className="text-2xl lg:text-3xl font-bold mb-2">
              Welcome back, {user?.name?.split(" ")[0] || "Admin"}! 👋
            </h2>
            <p className="text-red-100 text-sm lg:text-base">
              Manage your store — {stats.totalProducts} products, {stats.totalUsers} users
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={fetchDashboardData}
              className="px-4 py-2 bg-white/15 hover:bg-white/25 rounded-xl transition backdrop-blur-sm text-sm font-medium border border-white/10"
            >
              🔄 Refresh
            </button>
            <Link
              to="/admin/add-product"
              className="px-5 py-2 bg-white text-red-700 rounded-xl hover:bg-red-50 transition text-sm font-semibold shadow-lg"
            >
              + Add Product
            </Link>
          </div>
        </div>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-center gap-3">
          <span className="text-2xl">⚠️</span>
          <p className="text-amber-800 font-medium">{error}</p>
          <button onClick={fetchDashboardData} className="ml-auto px-4 py-2 bg-amber-100 text-amber-700 rounded-xl text-sm font-medium hover:bg-amber-200 transition">
            Retry
          </button>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
        {[
          {
            label: "Total Products",
            value: stats.totalProducts,
            subtext: `${stats.totalCategories} categories`,
            icon: "📦",
            iconBg: "bg-red-100",
            textColor: "text-red-600",
          },
          {
            label: "Total Use",
            value: stats.totalUseF,
            subtext: "Registered accounts",
            icon: "👥",
            iconBg: "bg-sky-100",
            textColor: "text-sky-600",
          },
          {
            label: "Inventory Value",
            value: formatCurrency(stats.totalValue),
            subtext: "Current stock value",
            icon: "💰",
            iconBg: "bg-emerald-100",
            textColor: "text-emerald-600",
          },
          {
            label: "Out of Stock",
            value: stats.outOfStock,
            subtext: stats.outOfStock > 0 ? "⚠️ Needs attention" : "✅ All in stock",
            icon: "📋",
            iconBg: stats.outOfStock > 0 ? "bg-amber-100" : "bg-green-100",
            textColor: stats.outOfStock > 0 ? "text-amber-600" : "text-green-600",
          },
        ].map((stat, i) => (
          <div
            key={i}
            className="bg-white rounded-2xl p-5 lg:p-6 shadow-sm border border-gray-100 hover:shadow-md transition-all duration-300"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-xl ${stat.iconBg}`}>
                <span className="text-2xl">{stat.icon}</span>
              </div>
            </div>
            <p className="text-2xl lg:text-3xl font-bold text-gray-900 mb-1">{stat.value}</p>
            <p className="text-sm text-gray-500">{stat.label}</p>
            <p className={`text-xs mt-2 font-medium ${stat.textColor}`}>{stat.subtext}</p>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-6">
        <Link to="/admin/add-product" className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md hover:border-red-200 transition-all group">
          <span className="text-4xl block mb-3 group-hover:scale-110 transition-transform inline-block">➕</span>
          <h3 className="text-lg font-bold text-gray-900 mb-1">Add Product</h3>
          <p className="text-sm text-gray-500">Create new listing</p>
        </Link>
        <Link to="/admin/users" className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md hover:border-red-200 transition-all group">
          <span className="text-4xl block mb-3 group-hover:scale-110 transition-transform inline-block">👥</span>
          <h3 className="text-lg font-bold text-gray-900 mb-1">Manage Users</h3>
          <p className="text-sm text-gray-500">{stats.totalUsers} registered users</p>
        </Link>
        <Link to="/" className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md hover:border-red-200 transition-all group">
          <span className="text-4xl block mb-3 group-hover:scale-110 transition-transform inline-block">🏪</span>
          <h3 className="text-lg font-bold text-gray-900 mb-1">View Store</h3>
          <p className="text-sm text-gray-500">See your storefront</p>
        </Link>
      </div>

      {/* Bottom Grid - Recent Products + Recent Users */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6">

        {/* Recent Products Preview Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 lg:p-6">
          <div className="flex justify-between items-center mb-5">
            <div>
              <h3 className="text-lg font-bold text-gray-900">Recent Products</h3>
              <p className="text-sm text-gray-500">{stats.totalProducts} total</p>
            </div>
            <Link to="/admin/products" className="text-sm font-semibold text-red-600 hover:text-red-700 transition">
              View All →
            </Link>
          </div>

          {recentProducts.length > 0 ? (
            <div className="space-y-3">
              {recentProducts.map((product) => {
                const stock = product.stock || 0;
                const statusColor = stock === 0 ? "bg-red-100 text-red-700" : stock <= 5 ? "bg-amber-100 text-amber-700" : "bg-emerald-100 text-emerald-700";

                return (
                  <div key={product._id} className="flex items-center gap-4 p-3 rounded-xl hover:bg-red-50/50 transition-colors">
                    {product.image ? (
                      <img src={product.image} alt={product.name} className="w-12 h-12 rounded-xl object-cover" />
                    ) : (
                      <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center text-xl">📦</div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-900 text-sm truncate">{product.name}</p>
                      <p className="text-xs text-gray-500">{product.category || "Uncategorized"}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-gray-900 text-sm">{formatCurrency(product.price)}</p>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColor}`}>
                        {stock} in stock
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-8">
              <span className="text-4xl block mb-3">📦</span>
              <p className="text-gray-500 text-sm">No products yet</p>
            </div>
          )}
        </div>

        {/* Recent Users Preview Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 lg:p-6">
          <div className="flex justify-between items-center mb-5">
            <div>
              <h3 className="text-lg font-bold text-gray-900">Recent Users</h3>
              <p className="text-sm text-gray-500">{stats.totalUsers} registered</p>
            </div>
            <Link to="/admin/users" className="text-sm font-semibold text-red-600 hover:text-red-700 transition">
              View All →
            </Link>
          </div>

          {recentUsers.length > 0 ? (
            <div className="space-y-3">
              {recentUsers.map((u) => (
                <div key={u._id} className="flex items-center gap-4 p-3 rounded-xl hover:bg-red-50/50 transition-colors">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg ${
                    u.role === "admin" ? "bg-gradient-to-br from-red-600 to-red-800" : "bg-gradient-to-br from-gray-600 to-gray-800"
                  }`}>
                    {u.name?.charAt(0)?.toUpperCase() || "?"}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-900 text-sm truncate">{u.name || "N/A"}</p>
                    <p className="text-xs text-gray-500 truncate">{u.email}</p>
                  </div>
                  <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                    u.role === "admin" ? "bg-red-50 text-red-700 border border-red-200" : "bg-gray-50 text-gray-600 border border-gray-200"
                  }`}>
                    {u.role}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <span className="text-4xl block mb-3">👥</span>
              <p className="text-gray-500 text-sm">No users yet</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;