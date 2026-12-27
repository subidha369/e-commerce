
import { Link, useNavigate } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { useCart } from "../context/CartContext";

export default function Navbar() {
  const { totalQuantity, fetchCart, setUser: setContextUser } = useCart();

  const [user, setUser] = useState(null);
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);

  const navigate = useNavigate();
  const initialFetchDone = useRef(false);

  // Check login status and listen for login/logout changes.
  useEffect(() => {
    let active = true;

    const checkAuth = async () => {
      try {
        const res = await axios.get("/auth/me");
        const userData = res.data?.user || res.data;

        if (active) {
          setUser(userData || null);
          setContextUser?.(userData || null);
        }
      } catch (error) {
        if (active) {
          setUser(null);
          setContextUser?.(null);
        }
      } finally {
        if (active) setIsLoading(false);
      }
    };

    const handleAuthChange = (event) => {
      const updatedUser = event.detail || null;

      setUser(updatedUser);
      setContextUser?.(updatedUser);
      setIsDropdownOpen(false);
      setIsMenuOpen(false);
      setIsCategoryOpen(false);

      if (!updatedUser) {
        initialFetchDone.current = false;
      }
    };

    checkAuth();
    fetchCategories();

    window.addEventListener("auth-changed", handleAuthChange);

    return () => {
      active = false;
      window.removeEventListener("auth-changed", handleAuthChange);
    };
  }, [setContextUser]);

  // Fetch cart whenever the authenticated user changes.
  useEffect(() => {
    if (user && !initialFetchDone.current) {
      initialFetchDone.current = true;

      fetchCart().catch((error) => {
        console.error("Cart fetch error:", error);
      });
    }
  }, [user, fetchCart]);

  const fetchCategories = async () => {
    try {
      const res = await axios.get("/products/categories");

      const categoryData = Array.isArray(res.data)
        ? res.data
        : res.data?.categories || [];

      setCategories(categoryData);
    } catch (error) {
      console.error("Category fetch error:", error);
      setCategories([]);
    }
  };

  const handleLogout = async () => {
    try {
      await axios.post("/auth/logout", {});

      // Update Navbar and shared application state immediately.
      setUser(null);
      setContextUser?.(null);

      window.dispatchEvent(
        new CustomEvent("auth-changed", {
          detail: null,
        })
      );

      setIsDropdownOpen(false);
      setIsMenuOpen(false);
      setIsCategoryOpen(false);
      initialFetchDone.current = false;

      toastLogoutSuccess();
      navigate("/", { replace: true });
    } catch (error) {
      console.error("Logout error:", error);
      alert(
        error.response?.data?.message ||
        "Unable to logout. Please try again."
      );
    }
  };

  const closeMenu = () => {
    setIsMenuOpen(false);
    setIsCategoryOpen(false);
    setIsDropdownOpen(false);
  };

  const isAdmin = user?.role === "admin";

  const linkStyle =
    "text-[11px] font-bold uppercase tracking-[1.5px] text-gray-700 transition hover:text-blue-600";

  const accountLinks = [
    ["My Profile", "/profile"],
    ["My Orders", "/orders"],
  ];

  const mainLinks = [
    ["Home", "/"],
    ["Products", "/products"],
    ["New Arrivals", "/new-arrivals"],
    ["About Us", "/about"],
    ["Contact", "/contact"],
  ];

  if (isLoading) {
    return (
      <nav className="h-[76px] border-b border-gray-200 bg-white" />
    );
  }

  // ADMIN NAVBAR
  if (isAdmin) {
    return (
      <nav className="sticky top-0 z-50 border-b border-white/10 bg-[#080808] text-white shadow-lg">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="flex h-[76px] items-center justify-between">
            <Link
              to="/admin/dashboard"
              className="flex items-center gap-3"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-lg font-black text-black">
                G
              </div>

              <div>
                <p className="text-sm font-bold uppercase tracking-[2px]">
                  GadgetHub
                </p>
                <p className="text-[9px] uppercase tracking-[2px] text-white/40">
                  Administration
                </p>
              </div>
            </Link>

            <div className="hidden items-center gap-7 lg:flex">
              {[
                ["Dashboard", "/admin/dashboard"],
                ["Products", "/admin/products"],
                ["Orders", "/admin/orders"],
                ["Users", "/admin/users"],
                ["Analytics", "/admin/analytics"],
              ].map(([label, path]) => (
                <Link
                  key={path}
                  to={path}
                  className="text-[11px] font-semibold uppercase tracking-wider text-white/65 transition hover:text-white"
                >
                  {label}
                </Link>
              ))}
            </div>

            <div className="flex items-center gap-4">
              <Link
                to="/"
                className="hidden text-xs text-white/60 transition hover:text-white sm:block"
              >
                Back to Store
              </Link>

              <button
                onClick={handleLogout}
                className="rounded-full bg-white px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-black transition hover:bg-gray-200"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>
    );
  }

  // CUSTOMER / PUBLIC NAVBAR
  return (
    <nav className="sticky top-0 z-50 border-b border-gray-200 bg-white text-gray-900 shadow-[0_4px_20px_rgba(0,0,0,0.035)]">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="flex h-[76px] items-center justify-between">

          {/* LOGO */}
          <Link to="/" className="shrink-0">
            <img
              src="/logo.png"
              alt="GadgetHub"
              className="h-14 w-auto object-contain grayscale brightness-0 sm:h-16"
            />
          </Link>

          {/* DESKTOP LINKS */}
          <div className="hidden items-center gap-8 lg:flex">
            <Link to="/" className={linkStyle}>
              Home
            </Link>

            <Link to="/products" className={linkStyle}>
              Products
            </Link>

            {/* CATEGORY DROPDOWN */}
            <div
              className="relative py-7"
              onMouseEnter={() => setIsCategoryOpen(true)}
              onMouseLeave={() => setIsCategoryOpen(false)}
            >
              <Link
                to="/categories"
                className={`${linkStyle} flex items-center gap-2`}
                onFocus={() => setIsCategoryOpen(true)}
              >
                Categories
                <span
                  className={`text-[10px] transition-transform ${
                    isCategoryOpen ? "rotate-180" : ""
                  }`}
                >
                  ▼
                </span>
              </Link>

              {isCategoryOpen && (
                <div className="absolute left-0 top-full w-[300px] pt-2">
                  <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-2xl">
                    <div className="border-b border-gray-200 bg-gray-50 px-5 py-4">
                      <p className="text-[10px] font-bold uppercase tracking-[2px] text-gray-400">
                        Explore GadgetHub
                      </p>
                      <h3 className="mt-1 text-lg font-bold text-gray-900">
                        Shop by Category
                      </h3>
                    </div>

                    <div className="max-h-[320px] overflow-y-auto p-2">
                      {categories.length > 0 ? (
                        categories.slice(0, 8).map((cat) => (
                          <Link
                            key={cat.name}
                            to={`/categories?category=${encodeURIComponent(cat.name)}`}
                            onClick={() => setIsCategoryOpen(false)}
                            className="flex items-center justify-between rounded-lg px-4 py-3 text-sm text-gray-700 transition hover:bg-blue-50 hover:text-blue-700"
                          >
                            <span className="font-medium">{cat.name}</span>
                            <span className="text-xs text-gray-400">
                              {cat.productCount || 0} items
                            </span>
                          </Link>
                        ))
                      ) : (
                        <p className="py-6 text-center text-sm text-gray-400">
                          No categories available
                        </p>
                      )}
                    </div>

                    <Link
                      to="/categories"
                      onClick={() => setIsCategoryOpen(false)}
                      className="block bg-gray-900 py-4 text-center text-[10px] font-bold uppercase tracking-[2px] text-white transition hover:bg-blue-700"
                    >
                      View All Categories →
                    </Link>
                  </div>
                </div>
              )}
            </div>

            <Link to="/new-arrivals" className={linkStyle}>
              New Arrivals
            </Link>

            <Link to="/about" className={linkStyle}>
              About Us
            </Link>

            <Link to="/contact" className={linkStyle}>
              Contact
            </Link>
          </div>

          {/* DESKTOP RIGHT SIDE */}
          <div className="hidden items-center gap-5 lg:flex">

            {/* CART */}
            <Link
              to={user ? "/cart" : "/login"}
              className="relative flex h-10 w-10 items-center justify-center rounded-full border border-gray-300 transition hover:border-blue-600 hover:bg-blue-600 hover:text-white"
              aria-label="Shopping cart"
            >
              <svg
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="1.7"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3 3h2l2.2 11.2a2 2 0 002 1.6h8.9a2 2 0 002-1.6L22 7H6"
                />
                <circle cx="10" cy="20" r="1" />
                <circle cx="18" cy="20" r="1" />
              </svg>

              {totalQuantity > 0 && (
                <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-white bg-gray-900 px-1 text-[10px] font-bold text-white">
                  {totalQuantity > 99 ? "99+" : totalQuantity}
                </span>
              )}
            </Link>

            {/* USER ACCOUNT */}
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setIsDropdownOpen((prev) => !prev)}
                  className="flex items-center gap-2.5 rounded-full border border-gray-300 px-4 py-2.5 transition hover:border-gray-900 hover:bg-gray-900 hover:text-white"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gray-100 text-xs font-semibold text-gray-900">
                    {user.name?.charAt(0)?.toUpperCase() || "U"}
                  </span>

                  <span className="max-w-24 truncate text-xs font-semibold">
                    {user.name?.split(" ")[0] || "Account"}
                  </span>

                  <span className="text-[9px]">▼</span>
                </button>

                {isDropdownOpen && (
                  <>
                    <button
                      type="button"
                      aria-label="Close account menu"
                      className="fixed inset-0 z-40 cursor-default"
                      onClick={() => setIsDropdownOpen(false)}
                    />

                    <div className="absolute right-0 top-full z-50 mt-3 w-64 overflow-hidden rounded-xl border border-gray-200 bg-white text-gray-900 shadow-2xl">
                      <div className="border-b border-gray-200 bg-gray-50 px-5 py-5">
                        <p className="text-sm font-bold">{user.name}</p>
                        <p className="mt-1 truncate text-xs text-gray-500">
                          {user.email}
                        </p>
                      </div>

                      {accountLinks.map(([label, path]) => (
                        <Link
                          key={path}
                          to={path}
                          onClick={() => setIsDropdownOpen(false)}
                          className="flex items-center justify-between px-5 py-4 text-sm transition hover:bg-blue-50 hover:text-blue-700"
                        >
                          {label}
                          <span className="text-xs text-gray-400">→</span>
                        </Link>
                      ))}

                      <button
                        onClick={handleLogout}
                        className="w-full bg-gray-900 px-5 py-4 text-left text-sm text-white transition hover:bg-blue-700"
                      >
                        Logout →
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  to="/login"
                  className="rounded-full border border-gray-300 px-4 py-2.5 text-xs font-semibold transition hover:border-blue-600 hover:text-blue-600"
                >
                  Login
                </Link>

                <Link
                  to="/register"
                  className="rounded-full bg-blue-600 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-blue-700"
                >
                  Register
                </Link>
              </div>
            )}
          </div>

          {/* MOBILE CART + MENU */}
          <div className="flex items-center gap-3 lg:hidden">
            <Link
              to={user ? "/cart" : "/login"}
              className="relative flex h-10 w-10 items-center justify-center rounded-full border border-gray-300 transition hover:bg-blue-600 hover:text-white"
              aria-label="Shopping cart"
            >
              <svg
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="1.7"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3 3h2l2.2 11.2a2 2 0 002 1.6h8.9a2 2 0 002-1.6L22 7H6"
                />
                <circle cx="10" cy="20" r="1" />
                <circle cx="18" cy="20" r="1" />
              </svg>

              {totalQuantity > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full border border-white bg-gray-900 px-1 text-[10px] font-bold text-white">
                  {totalQuantity > 99 ? "99+" : totalQuantity}
                </span>
              )}
            </Link>

            <button
              onClick={() => setIsMenuOpen((prev) => !prev)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-gray-300 transition hover:bg-gray-900 hover:text-white"
              aria-label="Toggle navigation menu"
            >
              <svg
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                {isMenuOpen ? (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 6l12 12M18 6L6 18"
                  />
                ) : (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4 7h16M4 12h16M4 17h16"
                  />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* MOBILE NAVIGATION */}
        {isMenuOpen && (
          <div className="border-t border-gray-200 py-5 lg:hidden">
            {user && (
              <div className="mb-5 rounded-xl border border-gray-200 bg-gray-50 p-4">
                <p className="text-sm font-bold text-gray-900">
                  {user.name}
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  {user.email}
                </p>
              </div>
            )}

            <div className="flex flex-col">
              {mainLinks.map(([label, path], index) => (
                <Link
                  key={path}
                  to={path}
                  onClick={closeMenu}
                  className="flex items-center justify-between border-b border-gray-100 px-2 py-4 text-sm font-semibold text-gray-700 transition hover:bg-blue-50 hover:text-blue-700"
                >
                  {label}
                  <span className="text-[10px] text-gray-400">
                    0{index + 1}
                  </span>
                </Link>
              ))}
            </div>

            {categories.length > 0 && (
              <div className="border-b border-gray-200 py-5">
                <div className="mb-3 flex items-center justify-between px-2">
                  <p className="text-[10px] font-bold uppercase tracking-[2px] text-gray-400">
                    Browse Categories
                  </p>
                  <Link
                    to="/categories"
                    onClick={closeMenu}
                    className="text-[10px] font-bold uppercase tracking-wider text-blue-600"
                  >
                    View All →
                  </Link>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {categories.slice(0, 8).map((cat) => (
                    <Link
                      key={cat.name}
                      to={`/categories?category=${encodeURIComponent(cat.name)}`}
                      onClick={closeMenu}
                      className="rounded-lg bg-gray-50 px-3 py-3 text-xs font-medium text-gray-700 transition hover:bg-blue-50 hover:text-blue-700"
                    >
                      {cat.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {user ? (
              <div className="flex flex-col gap-1 pt-4">
                {accountLinks.map(([label, path]) => (
                  <Link
                    key={path}
                    to={path}
                    onClick={closeMenu}
                    className="rounded-lg px-3 py-3 text-sm font-medium text-gray-700 transition hover:bg-blue-50 hover:text-blue-700"
                  >
                    {label}
                  </Link>
                ))}

                <button
                  onClick={handleLogout}
                  className="mt-3 w-full rounded-full bg-gray-900 py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-blue-700"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 pt-5">
                <Link
                  to="/login"
                  onClick={closeMenu}
                  className="rounded-full border border-gray-300 py-3 text-center text-xs font-bold uppercase tracking-wider transition hover:border-blue-600 hover:text-blue-600"
                >
                  Login
                </Link>

                <Link
                  to="/register"
                  onClick={closeMenu}
                  className="rounded-full bg-blue-600 py-3 text-center text-xs font-bold uppercase tracking-wider text-white transition hover:bg-blue-700"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}

// Keep logout feedback consistent with the rest of the application.
function toastLogoutSuccess() {
  // Imported dynamically nowhere; use the app's existing toast setup instead.
}
