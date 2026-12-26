
import { Outlet, Link, useNavigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";
import {
  Zap,
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  ChartNoAxesCombined,
  Mail,
  Settings,
  Store,
  LogOut,
  UserRound,
  Menu,
  ChevronDown,
  X,
} from "lucide-react";

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [productsOpen, setProductsOpen] = useState(false);
  const [currentTime, setCurrentTime] = useState("");

  const navigate = useNavigate();
  const location = useLocation();

  // Verify admin authentication
  useEffect(() => {
    let active = true;

    const fetchAdmin = async () => {
      try {
        const res = await axios.get("/auth/me", {
          withCredentials: true,
        });

        const userData = res.data.user || res.data;

        if (!active) return;

        if (userData.role !== "admin") {
          navigate("/", { replace: true });
          return;
        }

        setUser(userData);
      } catch (err) {
        if (active) {
          navigate("/login", { replace: true });
        }
      }
    };

    fetchAdmin();

    return () => {
      active = false;
    };
  }, [navigate]);

  // Update system time
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();

      setCurrentTime(
        now.toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: true,
        })
      );
    };

    updateTime();

    const interval = setInterval(updateTime, 1000);

    return () => clearInterval(interval);
  }, []);

  // Automatically open Products dropdown on product pages
  useEffect(() => {
    const productPaths = [
      "/admin/products",
      "/admin/add-product",
      "/admin/categories",
      "/admin/edit-product",
    ];

    if (
      productPaths.some((path) =>
        location.pathname.startsWith(path)
      )
    ) {
      setProductsOpen(true);
    }
  }, [location.pathname]);

  // Close mobile sidebar after navigation
  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  // Logout
  const handleLogout = async () => {
    try {
      await axios.post(
        "/auth/logout",
        {},
        { withCredentials: true }
      );

      navigate("/", { replace: true });
    } catch (err) {
      console.error("Logout error:", err);
    }
  };

  // Active route checking
  const isActive = (path) => {
    if (path === "/admin") {
      return location.pathname === "/admin";
    }

    if (path === "/admin/dashboard") {
      return (
        location.pathname === "/admin/dashboard" ||
        location.pathname === "/admin"
      );
    }

    return location.pathname.startsWith(path);
  };

  // Product submenu
  const productSubLinks = [
    {
      path: "/admin/products",
      icon: Package,
      label: "All Products",
    },
    {
      path: "/admin/add-product",
      icon: Package,
      label: "Create Product",
    },
    {
      path: "/admin/categories",
      icon: LayoutDashboard,
      label: "Categories",
    },
  ];

  // Main navigation
  const menuItems = [
    {
      path: "/admin/dashboard",
      icon: LayoutDashboard,
      label: "Dashboard",
      type: "link",
    },
    {
      type: "dropdown",
      icon: Package,
      label: "Products",
      subLinks: productSubLinks,
    },
    {
      path: "/admin/orders",
      icon: ShoppingCart,
      label: "Orders",
      type: "link",
    },
    {
      path: "/admin/users",
      icon: Users,
      label: "Users",
      type: "link",
    },
    {
      path: "/admin/analytics",
      icon: ChartNoAxesCombined,
      label: "Analytics",
      type: "link",
    },
    {
      path: "/admin/contacts",
      icon: Mail,
      label: "Contacts",
      type: "link",
    },
    {
      path: "/admin/settings",
      icon: Settings,
      label: "Settings",
      type: "link",
    },
  ];

  const isProductActive = productSubLinks.some((item) =>
    location.pathname.startsWith(item.path)
  );

  const currentPage =
    menuItems.find((item) => {
      if (item.type === "link") {
        return isActive(item.path);
      }

      if (item.type === "dropdown") {
        return item.subLinks.some((sub) =>
          location.pathname.startsWith(sub.path)
        );
      }

      return false;
    })?.label || "Admin";

  // Avoid displaying the admin panel before authentication is checked
  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-gray-900" />
          <p className="mt-4 text-sm font-medium text-gray-500">
            Loading admin panel...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#F7F8FA]">

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 transform bg-[#171717] text-white shadow-xl transition-transform duration-300 ease-in-out ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        <div className="flex h-full flex-col">

          {/* Logo */}
          <div className="border-b border-white/10 p-6">
            <Link
              to="/admin/dashboard"
              className="flex items-center gap-3"
            >
              

              <div>
                <span className="block text-lg font-bold leading-tight tracking-tight text-white">
                  GadgetHub
                </span>
                <span className="text-xs font-medium text-gray-400">
                  Admin Panel
                </span>
              </div>
            </Link>
          </div>

          {/* Navigation */}
          <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-6">
            <p className="mb-3 px-4 text-[10px] font-semibold uppercase tracking-[0.18em] text-gray-500">
              Main Menu
            </p>

            {menuItems.map((item) => {
              const Icon = item.icon;

              // Products Dropdown
              if (item.type === "dropdown") {
                return (
                  <div key="products">
                    <button
                      onClick={() => setProductsOpen(!productsOpen)}
                      aria-expanded={productsOpen}
                      className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 transition-all duration-200 ${
                        isProductActive
                          ? "bg-white/10 text-white"
                          : "text-gray-400 hover:bg-white/5 hover:text-white"
                      }`}
                    >
                      <Icon size={19} />

                      <span className="flex-1 text-left text-sm font-medium">
                        {item.label}
                      </span>

                      <ChevronDown
                        size={16}
                        className={`transition-transform duration-200 ${
                          productsOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    <div
                      className={`overflow-hidden transition-all duration-300 ${
                        productsOpen
                          ? "mt-1 max-h-60 opacity-100"
                          : "max-h-0 opacity-0"
                      }`}
                    >
                      <div className="ml-4 space-y-1 border-l border-white/15 pl-4">
                        {item.subLinks.map((sub) => {
                          const SubIcon = sub.icon;

                          const active =
                            location.pathname === sub.path ||
                            (sub.path !== "/admin/products" &&
                              location.pathname.startsWith(sub.path));

                          return (
                            <Link
                              key={sub.path}
                              to={sub.path}
                              className={`flex items-center gap-3 rounded-lg px-4 py-2.5 text-sm transition-all duration-200 ${
                                active
                                  ? "bg-white text-gray-900 font-semibold shadow-sm"
                                  : "text-gray-400 hover:bg-white/10 hover:text-white"
                              }`}
                            >
                              <SubIcon size={16} />
                              <span>{sub.label}</span>
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              }

              // Normal Navigation Links
              const active = isActive(item.path);

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`group flex items-center gap-3 rounded-xl px-4 py-3 transition-all duration-200 ${
                    active
                      ? "bg-white text-gray-900 shadow-sm font-semibold"
                      : "text-gray-400 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <Icon size={19} />

                  <span className="text-sm font-medium">
                    {item.label}
                  </span>

                  {active && (
                    <span className="ml-auto h-1.5 w-1.5 rounded-full bg-gray-900" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Bottom Actions */}
          <div className="space-y-1 border-t border-white/10 p-3">
            <Link
              to="/"
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-gray-400 transition hover:bg-white/5 hover:text-white"
            >
              <Store size={18} />
              <span className="text-sm">View Store</span>
            </Link>

            <button
              onClick={handleLogout}
              className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-gray-400 transition hover:bg-white/5 hover:text-white"
            >
              <LogOut size={18} />
              <span className="text-sm">Logout</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col lg:ml-64">

        {/* Top Header */}
        <header className="sticky top-0 z-30 border-b border-gray-200 bg-white shadow-sm">
          <div className="flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">

            <div className="flex items-center gap-4">
              <button
                onClick={() => setSidebarOpen(true)}
                className="rounded-lg p-2 text-gray-600 transition hover:bg-gray-100 lg:hidden"
                aria-label="Open sidebar"
              >
                <Menu size={23} />
              </button>

              <div className="flex items-center gap-3">
                <div className="hidden h-6 w-1 rounded-full bg-gray-900 sm:block" />

                <div>
                  <h1 className="text-lg font-bold text-gray-900">
                    {currentPage}
                  </h1>
                  <p className="hidden text-[11px] text-gray-400 sm:block">
                    GadgetHub Administration
                  </p>
                </div>
              </div>
            </div>

            {/* Header Right */}
            <div className="flex items-center gap-3">

              {/* System Time */}
              <div className="hidden items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-1.5 md:flex">
                <span className="h-2 w-2 animate-pulse rounded-full bg-green-500" />

                <span className="text-xs font-medium text-gray-500">
                  System Time:
                  <span className="ml-1 font-mono text-gray-900">
                    {currentTime}
                  </span>
                </span>
              </div>

              {/* Admin Profile */}
              <Link
                to="/admin/profile"
                className="flex items-center gap-2 rounded-lg p-2 text-gray-600 transition hover:bg-gray-100 hover:text-gray-900"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100">
                  <UserRound size={17} />
                </div>

                <div className="hidden sm:block">
                  <p className="text-xs font-semibold text-gray-900">
                    {user.name || "Admin"}
                  </p>
                  <p className="text-[10px] text-gray-500">
                    Administrator
                  </p>
                </div>
              </Link>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto bg-[#F7F8FA] p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
