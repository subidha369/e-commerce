import { Outlet, Link, useNavigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [productsOpen, setProductsOpen] = useState(false);
  const [currentTime, setCurrentTime] = useState("");
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const fetchAdmin = async () => {
      try {
        const res = await axios.get("/auth/me", { withCredentials: true });
        const userData = res.data.user || res.data;
        if (userData.role !== "admin") {
          navigate("/");
          return;
        }
        setUser(userData);
      } catch (err) {
        navigate("/login");
      }
    };
    fetchAdmin();
  }, [navigate]);

  // Update system time every second
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const timeString = now.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true,
      });
      setCurrentTime(timeString);
    };
    
    updateTime(); // Initial call
    const interval = setInterval(updateTime, 1000);
    
    return () => clearInterval(interval);
  }, []);

  // Auto-open products dropdown when on product sub-pages
  useEffect(() => {
    const productPaths = ["/admin/products", "/admin/add-product", "/admin/categories", "/admin/edit-product"];
    if (productPaths.some(path => location.pathname.startsWith(path))) {
      setProductsOpen(true);
    }
  }, [location.pathname]);

  const handleLogout = async () => {
    try {
      await axios.post("/auth/logout", {}, { withCredentials: true });
      navigate("/");
    } catch (err) {
      console.error("Logout error:", err);
    }
  };

  const isActive = (path) => {
    if (path === '/admin' && location.pathname === '/admin') return true;
    if (path !== '/admin' && location.pathname.startsWith(path)) return true;
    return false;
  };

  const productSubLinks = [
    { path: "/admin/products", icon: "📋", label: "All Products" },
    { path: "/admin/add-product", icon: "➕", label: "Create Product" },
    { path: "/admin/categories", icon: "📂", label: "Categories" },
  ];

  const menuItems = [
    { path: "/admin/dashboard", icon: "📊", label: "Dashboard", type: "link" },
    { type: "dropdown", icon: "📦", label: "Products", subLinks: productSubLinks },
    { path: "/admin/orders", icon: "🛒", label: "Orders", type: "link" },
    { path: "/admin/users", icon: "👥", label: "Users", type: "link" },
    { path: "/admin/analytics", icon: "📈", label: "Analytics", type: "link" },
    { path: "/admin/contacts", icon: "✉️", label: "Contacts", type: "link" },
    { path: "/admin/settings", icon: "⚙️", label: "Settings", type: "link" },
  ];

  const currentPage = menuItems.find(item => {
    if (item.type === "link") return isActive(item.path);
    if (item.type === "dropdown") return item.subLinks.some(sl => location.pathname.startsWith(sl.path));
    return false;
  })?.label || 'Admin';

  const isProductActive = productSubLinks.some(sl => location.pathname.startsWith(sl.path));

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar Overlay for mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden backdrop-blur-sm"
          onClick={() => setSidebarOpen(false)}
        ></div>
      )}

      {/* Fixed Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-gradient-to-b from-red-900 via-red-800 to-red-950 text-white 
        transform transition-transform duration-300 ease-in-out shadow-2xl
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0 
      `}>
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="p-6 border-b border-red-700/50">
            <Link to="/admin/dashboard" className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-lg shadow-black/20">
                <span className="text-xl">⚡</span>
              </div>
              <div>
                <span className="text-lg font-bold text-white block leading-tight">GadgetHubs</span>
                <span className="text-xs text-red-200 font-medium">Admin Panel</span>
              </div>
            </Link>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-3 py-6 space-y-1 overflow-y-auto">
            {menuItems.map((item) => {
              if (item.type === "dropdown") {
                return (
                  <div key="products">
                    <button
                      onClick={() => setProductsOpen(!productsOpen)}
                      className={`
                        w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200
                        ${isProductActive
                          ? 'bg-white/20 text-white'
                          : 'text-red-100 hover:bg-white/10 hover:text-white'
                        }
                      `}
                    >
                      <span className="text-lg">{item.icon}</span>
                      <span className="font-medium text-sm flex-1 text-left">{item.label}</span>
                      <span className={`text-xs transition-transform duration-200 ${productsOpen ? 'rotate-180' : ''}`}>
                        ▼
                      </span>
                    </button>
                    
                    {/* Submenu */}
                    <div className={`
                      overflow-hidden transition-all duration-300
                      ${productsOpen ? 'max-h-60 opacity-100 mt-1' : 'max-h-0 opacity-0'}
                    `}>
                      <div className="ml-4 pl-4 border-l border-red-400/30 space-y-1">
                        {item.subLinks.map((sub) => (
                          <Link
                            key={sub.path}
                            to={sub.path}
                            onClick={() => setSidebarOpen(false)}
                            className={`
                              flex items-center space-x-3 px-4 py-2.5 rounded-lg transition-all duration-200 text-sm
                              ${location.pathname === sub.path || (sub.path !== '/admin/products' && location.pathname.startsWith(sub.path))
                                ? 'bg-white text-red-700 shadow-md font-semibold'
                                : 'text-red-100 hover:bg-white/10 hover:text-white'
                              }
                            `}
                          >
                            <span className="text-base">{sub.icon}</span>
                            <span className="font-medium">{sub.label}</span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              }

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={`
                    flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 group
                    ${isActive(item.path)
                      ? 'bg-white text-red-700 shadow-lg shadow-black/20 font-semibold'
                      : 'text-red-100 hover:bg-white/10 hover:text-white'
                    }
                  `}
                >
                  <span className="text-lg">{item.icon}</span>
                  <span className="font-medium text-sm">{item.label}</span>
                  {isActive(item.path) && (
                    <span className="ml-auto w-1.5 h-1.5 bg-red-700 rounded-full"></span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Bottom Actions */}
          <div className="p-3 border-t border-red-700/50 space-y-1">
            <Link
              to="/"
              className="flex items-center space-x-3 px-4 py-3 rounded-xl text-red-100 hover:bg-white/10 hover:text-white transition"
            >
              <span>🏪</span>
              <span className="text-sm">View Store</span>
            </Link>
            <button
              onClick={handleLogout}
              className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-red-200 hover:bg-red-600/20 hover:text-white transition"
            >
              <span>🚪</span>
              <span className="text-sm">Logout</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 lg:ml-64">
        {/* Top Bar */}
        <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-30">
          <div className="flex items-center justify-between px-4 sm:px-6 lg:px-8 h-16">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden text-gray-600 hover:text-white hover:bg-red-600 p-2 rounded-lg transition"
              >
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
              <div className="flex items-center space-x-3">
                <div className="hidden sm:block w-1 h-6 bg-red-600 rounded-full"></div>
                <h1 className="text-lg font-bold text-gray-900">{currentPage}</h1>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              {/* System Time */}
              <div className="hidden md:flex items-center space-x-2 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-200">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                <span className="text-xs text-gray-600 font-medium">
                  System Time: <span className="text-gray-900 font-mono">{currentTime}</span>
                </span>
              </div>
              
              <Link
                to="/admin/profile"
                className="flex items-center space-x-2 text-gray-600 hover:text-red-600 p-2 rounded-lg hover:bg-red-50 transition"
              >
                <span className="text-xl">👤</span>
                <span className="text-sm font-medium hidden sm:block">Profile</span>
              </Link>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 bg-gray-50 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}