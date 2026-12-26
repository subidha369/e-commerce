
import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState, useRef } from "react";
import axios from "axios";
import { useCart } from "../context/CartContext";

export default function Navbar() {
  const { totalQuantity, fetchCart } = useCart();

  const [user, setUser] = useState(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const navigate = useNavigate();
  const initialFetchDone = useRef(false);

  useEffect(() => {
    checkAuth();
    fetchCategories();
  }, []);

  useEffect(() => {
    if (user && !initialFetchDone.current) {
      initialFetchDone.current = true;
      fetchCart();
    }
  }, [user, fetchCart]);

  const checkAuth = async () => {
    try {
      const res = await axios.get("/auth/me", {
        withCredentials: true,
      });

      setUser(res.data.user || res.data);
    } catch {
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await axios.get("/products/categories");
      setCategories(res.data || []);
    } catch {
      setCategories([]);
    }
  };

  const handleLogout = async () => {
    try {
      await axios.post(
        "/auth/logout",
        {},
        { withCredentials: true }
      );

      setUser(null);
      setIsDropdownOpen(false);
      setIsMenuOpen(false);
      initialFetchDone.current = false;
      navigate("/");
    } catch (err) {
      console.error("Logout error:", err);
    }
  };

  const closeMenu = () => {
    setIsMenuOpen(false);
    setIsCategoryOpen(false);
    setIsDropdownOpen(false);
  };

  if (isLoading) {
    return <nav className="h-[76px] bg-white border-b border-[#E8E8E8]" />;
  }

  const isAdmin = user?.role === "admin";

  const linkStyle =
    "text-[11px] font-bold uppercase tracking-[1.5px] text-black/70 hover:text-black transition duration-300";

  const accountLinks = [
    ["My Profile", "/profile"],
    ["My Orders", "/orders"],
    ["Wishlist", "/wishlist"],
  ];

  const mainLinks = [
    ["Home", "/"],
    ["Products", "/products"],
    ["New Arrivals", "/new-arrivals"],
    ["Contact", "/contact"],
  ];

  // ADMIN NAVBAR
  if (isAdmin) {
    return (
      <nav className="sticky top-0 z-50 bg-[#080808] text-white border-b border-white/10 shadow-lg">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
          <div className="h-[76px] flex items-center justify-between">

            <Link to="/admin/dashboard" className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white text-black flex items-center justify-center font-black text-lg">
                G
              </div>
              <div>
                <p className="text-sm font-bold tracking-[2px] uppercase">
                  GadgetHubs
                </p>
                <p className="text-[9px] tracking-[2px] text-white/40 uppercase">
                  Administration
                </p>
              </div>
            </Link>

            <div className="hidden lg:flex items-center gap-8">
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
                  className="text-[11px] font-semibold uppercase tracking-wider text-white/70 hover:text-white transition"
                >
                  {label}
                </Link>
              ))}
            </div>

            <div className="flex items-center gap-4">
              <Link
                to="/"
                className="hidden sm:block text-xs text-white/60 hover:text-white"
              >
                Back to Store
              </Link>

              <button
                onClick={handleLogout}
                className="px-5 py-2.5 rounded-full bg-white text-black text-xs font-bold uppercase tracking-wider hover:bg-gray-200 transition"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>
    );
  }

  // PUBLIC NAVBAR
  return (
    <nav className="sticky top-0 z-50 bg-white text-black border-b border-[#E8E8E8] shadow-[0_4px_20px_rgba(0,0,0,0.035)]">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">

        <div className="h-[76px] flex items-center justify-between">

          {/* LOGO */}
          <Link to="/" className="flex-shrink-0">
            <img
              src="/logo.png"
              alt="GadgetHubs"
              className="h-14 sm:h-16 w-auto object-contain grayscale brightness-0"
            />
          </Link>

          {/* DESKTOP NAVIGATION */}
          <div className="hidden lg:flex items-center gap-8">

            <Link to="/" className={linkStyle}>
              Home
            </Link>

            <Link to="/products" className={linkStyle}>
              Products
            </Link>

            {/* PROFESSIONAL CATEGORY DROPDOWN */}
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
                  className={`text-[10px] transition-transform duration-300 ${
                    isCategoryOpen ? "rotate-180" : ""
                  }`}
                >
                  ▼
                </span>
              </Link>

              {isCategoryOpen && (
                <div className="absolute top-full left-0 pt-2 w-[320px]">
                  <div className="bg-white rounded-xl border border-[#E8E8E8] shadow-2xl overflow-hidden">

                    {/* DROPDOWN HEADER */}
                    <div className="px-5 py-5 bg-[#F7F7F7] border-b border-[#E8E8E8]">
                      <p className="text-[10px] font-bold uppercase tracking-[2px] text-gray-400">
                        Explore GadgetHub
                      </p>
                      <div className="flex justify-between items-center mt-1">
                        <h3 className="text-lg font-bold">
                          Shop by Category
                        </h3>
                        <span className="text-xs text-gray-400">
                          {categories.length} Categories
                        </span>
                      </div>
                    </div>

                    {/* CATEGORY LIST */}
                    <div className="p-2 max-h-[340px] overflow-y-auto">
                      {categories.length > 0 ? (
                        categories.slice(0, 8).map((cat) => (
                          <Link
                            key={cat.name}
                            to={`/categories?category=${encodeURIComponent(cat.name)}`}
                            onClick={() => setIsCategoryOpen(false)}
                            className="flex items-center justify-between px-4 py-3 rounded-lg text-sm text-gray-700 hover:bg-black hover:text-white transition-all duration-200 group"
                          >
                            <span className="font-medium">
                              {cat.name}
                            </span>
                            <span className="flex items-center gap-3">
                              <span className="text-xs text-gray-400 group-hover:text-white/60">
                                {cat.productCount || 0} items
                              </span>
                              <span className="text-sm opacity-40 group-hover:opacity-100">
                                →
                              </span>
                            </span>
                          </Link>
                        ))
                      ) : (
                        <p className="text-sm text-gray-400 text-center py-6">
                          No categories available
                        </p>
                      )}
                    </div>

                    {/* VIEW ALL */}
                    <Link
                      to="/categories"
                      onClick={() => setIsCategoryOpen(false)}
                      className="flex items-center justify-center gap-2 bg-black text-white py-4 text-[10px] font-bold uppercase tracking-[2px] hover:bg-gray-800 transition"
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

            <Link to="/contact" className={linkStyle}>
              Contact
            </Link>
          </div>

          {/* DESKTOP RIGHT SIDE */}
          <div className="hidden lg:flex items-center gap-5">

            {/* CART */}
            <Link
              to={user ? "/cart" : "/login"}
              className="relative w-10 h-10 flex items-center justify-center rounded-full border border-black/15 hover:bg-black hover:text-white transition duration-300"
              aria-label="Shopping cart"
            >
              <svg
                className="w-5 h-5"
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
                <span className="absolute -top-1.5 -right-1.5 min-w-5 h-5 px-1 rounded-full bg-black text-white text-[10px] font-bold flex items-center justify-center border-2 border-white">
                  {totalQuantity > 99 ? "99+" : totalQuantity}
                </span>
              )}
            </Link>

            {/* USER ACCOUNT */}
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className="flex items-center gap-2.5 rounded-full border border-black/15 px-4 py-2.5 hover:bg-black hover:text-white transition"
                >
                  <span className="w-6 h-6 rounded-full bg-gray-100 text-black flex items-center justify-center text-xs">
                    {user.name?.charAt(0)?.toUpperCase() || "U"}
                  </span>
                  <span className="text-xs font-semibold max-w-24 truncate">
                    {user.name?.split(" ")[0]}
                  </span>
                  <span className="text-[9px]">▼</span>
                </button>

                {isDropdownOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setIsDropdownOpen(false)}
                    />

                    <div className="absolute right-0 top-full mt-3 w-64 bg-white rounded-xl shadow-2xl border border-[#E8E8E8] overflow-hidden z-50">

                      <div className="px-5 py-5 bg-[#F7F7F7] border-b border-[#E8E8E8]">
                        <p className="text-sm font-bold">{user.name}</p>
                        <p className="text-xs text-gray-500 mt-1 truncate">
                          {user.email}
                        </p>
                      </div>

                      {accountLinks.map(([label, path]) => (
                        <Link
                          key={path}
                          to={path}
                          onClick={() => setIsDropdownOpen(false)}
                          className="flex items-center justify-between px-5 py-4 text-sm hover:bg-black hover:text-white transition"
                        >
                          {label}
                          <span className="text-xs opacity-40">→</span>
                        </Link>
                      ))}

                      <button
                        onClick={handleLogout}
                        className="w-full text-left px-5 py-4 bg-black text-white text-sm hover:bg-gray-800 transition"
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
                  className="px-4 py-2.5 rounded-full text-xs font-semibold border border-black/15 hover:bg-black hover:text-white transition"
                >
                  Login
                </Link>

                <Link
                  to="/register"
                  className="px-5 py-2.5 rounded-full bg-black text-white text-xs font-bold uppercase tracking-wider hover:bg-gray-800 transition"
                >
                  Register
                </Link>
              </div>
            )}
          </div>

          {/* MOBILE CART AND MENU */}
          <div className="flex lg:hidden items-center gap-3">

            <Link
              to={user ? "/cart" : "/login"}
              className="relative w-10 h-10 flex items-center justify-center rounded-full border border-black/15 hover:bg-black hover:text-white transition"
              aria-label="Shopping cart"
            >
              <svg
                className="w-5 h-5"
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
                <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-black text-white text-[10px] font-bold flex items-center justify-center border border-white">
                  {totalQuantity > 99 ? "99+" : totalQuantity}
                </span>
              )}
            </Link>

            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="w-10 h-10 rounded-full border border-black/15 flex items-center justify-center hover:bg-black hover:text-white transition"
              aria-label="Toggle menu"
            >
              <svg
                className="w-5 h-5"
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
          <div className="lg:hidden border-t border-[#E8E8E8] py-5">

            {user && (
              <div className="mx-1 mb-5 p-4 rounded-xl bg-[#F7F7F7] border border-[#E8E8E8]">
                <p className="text-sm font-bold">{user.name}</p>
                <p className="text-xs text-gray-500 mt-1">
                  {user.email}
                </p>
              </div>
            )}

            {/* MAIN LINKS */}
            <div className="flex flex-col">
              {mainLinks.map(([label, path], index) => (
                <Link
                  key={path}
                  to={path}
                  onClick={closeMenu}
                  className="flex items-center justify-between py-4 px-2 border-b border-[#E8E8E8] text-sm font-semibold text-black/75 hover:text-white hover:bg-black transition"
                >
                  {label}
                  <span className="text-[10px] opacity-40">
                    0{index + 1}
                  </span>
                </Link>
              ))}
            </div>

            {/* MOBILE CATEGORIES */}
            {categories.length > 0 && (
              <div className="py-5 border-b border-[#E8E8E8]">
                <div className="flex items-center justify-between px-2 mb-3">
                  <p className="text-[10px] font-bold uppercase tracking-[2px] text-gray-400">
                    Browse Categories
                  </p>
                  <Link
                    to="/categories"
                    onClick={closeMenu}
                    className="text-[10px] font-bold uppercase tracking-wider hover:underline"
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
                      className="px-3 py-3 rounded-lg bg-[#F7F7F7] text-xs font-medium hover:bg-black hover:text-white transition"
                    >
                      {cat.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* ACCOUNT LINKS */}
            {user ? (
              <div className="pt-4 flex flex-col gap-1">
                {accountLinks.map(([label, path]) => (
                  <Link
                    key={path}
                    to={path}
                    onClick={closeMenu}
                    className="px-3 py-3 text-sm font-medium text-black/70 hover:bg-black hover:text-white rounded-lg transition"
                  >
                    {label}
                  </Link>
                ))}

                <button
                  onClick={handleLogout}
                  className="mt-3 w-full rounded-full bg-black text-white py-3 text-xs font-bold uppercase tracking-wider hover:bg-gray-800 transition"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 pt-5">
                <Link
                  to="/login"
                  onClick={closeMenu}
                  className="text-center py-3 rounded-full border border-black/20 text-xs font-bold uppercase tracking-wider hover:bg-black hover:text-white transition"
                >
                  Login
                </Link>

                <Link
                  to="/register"
                  onClick={closeMenu}
                  className="text-center py-3 rounded-full bg-black text-white text-xs font-bold uppercase tracking-wider hover:bg-gray-800 transition"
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
