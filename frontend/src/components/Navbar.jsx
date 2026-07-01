
import { Link, useNavigate, useLocation } from "react-router-dom";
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
  const location = useLocation();
  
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
      const res = await axios.get("/auth/me", { withCredentials: true });
      const userData = res.data.user || res.data;
      setUser(userData);
    } catch (err) {
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await axios.get("/products/categories");
      setCategories(res.data || []);
    } catch (err) {
      setCategories([]);
    }
  };

  const handleLogout = async () => {
    try {
      await axios.post("/auth/logout", {}, { withCredentials: true });
      setUser(null);
      setIsDropdownOpen(false);
      setIsMenuOpen(false);
      initialFetchDone.current = false;
      navigate("/");
    } catch (err) {
      console.error("Logout error:", err);
    }
  };

  if (isLoading) {
    return (
      <nav className="bg-white shadow-sm h-16 border-b border-gray-100"></nav>
    );
  }

  const isAdmin = user?.role === "admin";

  // ========== ADMIN NAVBAR ==========
  if (isAdmin) {
    return (
      <nav className="bg-gray-900 text-white shadow-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center space-x-8">
              <Link to="/admin/dashboard" className="flex items-center space-x-2">
                <span className="text-2xl">🛡️</span>
                <span className="text-xl font-bold text-primary-500">Admin Panel</span>
              </Link>
              <div className="hidden md:flex space-x-6">
                <Link to="/admin/dashboard" className="hover:text-primary-400 transition text-sm font-medium">Dashboard</Link>
                <Link to="/admin/products" className="hover:text-primary-400 transition text-sm font-medium">Products</Link>
                <Link to="/admin/orders" className="hover:text-primary-400 transition text-sm font-medium">Orders</Link>
                <Link to="/admin/users" className="hover:text-primary-400 transition text-sm font-medium">Users</Link>
                <Link to="/admin/analytics" className="hover:text-primary-400 transition text-sm font-medium">Analytics</Link>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Link to="/" className="text-gray-400 hover:text-white text-sm transition">
                ← Back to Store
              </Link>
              <button
                onClick={handleLogout}
                className="bg-primary-600 hover:bg-primary-700 px-4 py-2 rounded-lg text-sm font-medium transition"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>
    );
  }

  // ========== PUBLIC NAVBAR (Guest & Customer) ==========
  return (
    <nav className="bg-white shadow-md sticky top-0 z-50 border-b-2 border-primary-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-22 items-center">

          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2 group flex-shrink-0">
            <img src="/logo.png" alt="Logo" className="md:h-20 object-contain group-hover:animate-pulse" />
          </Link>


          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center space-x-8">
            <Link to="/" className="relative text-gray-700 hover:text-primary-600 font-medium transition text-sm uppercase tracking-wide after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-0 hover:after:w-full after:bg-primary-600 after:transition-all">
              Home
            </Link>
            <Link to="/products" className="relative text-gray-700 hover:text-primary-600 font-medium transition text-sm uppercase tracking-wide after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-0 hover:after:w-full after:bg-primary-600 after:transition-all">
              Products
            </Link>

            {/* Categories Dropdown */}
            <div className="relative" onMouseEnter={() => setIsCategoryOpen(true)} onMouseLeave={() => setIsCategoryOpen(false)}>
              <Link
                to="/categories"
                className="relative text-gray-700 hover:text-primary-600 font-medium transition text-sm uppercase tracking-wide after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-0 hover:after:w-full after:bg-primary-600 after:transition-all flex items-center gap-1"
              >
                Categories
                <span className="text-xs">▼</span>
              </Link>

              {/* Dropdown Menu */}
              {isCategoryOpen && categories.length > 0 && (
                <div className="absolute top-full left-0 mt-2 w-56 bg-white rounded-xl shadow-2xl border border-gray-100 overflow-hidden z-50">
                  <div className="py-2">
                    {categories.slice(0, 8).map((cat) => (
                      <Link
                        key={cat.name}
                        to={`/categories?category=${cat.name}`}
                        onClick={() => setIsCategoryOpen(false)}
                        className="block px-4 py-3 hover:bg-primary-50 text-gray-700 hover:text-primary-600 transition text-sm font-medium"
                      >
                        {cat.name}
                        <span className="text-xs text-gray-400 ml-2">({cat.productCount || 0})</span>
                      </Link>
                    ))}
                    <hr className="border-gray-100 my-1" />
                    <Link
                      to="/categories"
                      onClick={() => setIsCategoryOpen(false)}
                      className="block px-4 py-3 hover:bg-primary-50 text-primary-600 font-semibold transition text-sm text-center"
                    >
                      View All Categories →
                    </Link>
                  </div>
                </div>
              )}
            </div>

            <Link to="/new-arrivals" className="text-gray-700 hover:text-primary-600 font-medium transition text-sm uppercase tracking-wide">
              New Arrivals
            </Link>

            <Link to="/contact" className="text-gray-700 hover:text-primary-600 font-medium transition text-sm uppercase tracking-wide">
              Contact Us
            </Link>
          </div>

          {/* Right Side */}
          <div className="hidden md:flex items-center space-x-4">

            {/* Cart Icon - Using Context */}
            <Link
              to={user ? "/cart" : "/login"}
              className="relative p-2 hover:bg-primary-50 rounded-full transition"
            >
              <span className="text-2xl">🛒</span>
              {totalQuantity > 0 && (
                <span className="absolute -top-1 -right-1 bg-primary-600 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center animate-pulse">
                  {totalQuantity > 99 ? '99+' : totalQuantity}
                </span>
              )}
            </Link>

            {/* User is Logged In */}
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className="flex items-center space-x-2 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-full transition font-medium shadow-md"
                >
                  <span>👤</span>
                  <span className="text-sm">{user.name?.split(' ')[0]}</span>
                  <span className="text-xs ml-1">▼</span>
                </button>

                {/* Dropdown */}
                {isDropdownOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setIsDropdownOpen(false)}
                    ></div>

                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-2xl border border-gray-100 overflow-hidden z-50">
                      <div className="px-4 py-3 bg-primary-50 border-b border-primary-100">
                        <p className="text-sm font-semibold text-gray-900">{user.name}</p>
                        <p className="text-xs text-gray-500">{user.email}</p>
                      </div>
                      <Link to="/profile" onClick={() => setIsDropdownOpen(false)} className="block px-4 py-3 hover:bg-gray-50 text-gray-700 flex items-center space-x-3 transition">
                        <span>👤</span><span>My Profile</span>
                      </Link>
                      <Link to="/orders" onClick={() => setIsDropdownOpen(false)} className="block px-4 py-3 hover:bg-gray-50 text-gray-700 flex items-center space-x-3 transition">
                        <span>📦</span><span>My Orders</span>
                      </Link>
                      <Link to="/wishlist" onClick={() => setIsDropdownOpen(false)} className="block px-4 py-3 hover:bg-gray-50 text-gray-700 flex items-center space-x-3 transition">
                        <span>❤️</span><span>Wishlist</span>
                      </Link>
                      <hr className="border-gray-100" />
                      <button onClick={handleLogout} className="w-full text-left px-4 py-3 hover:bg-primary-50 text-primary-600 flex items-center space-x-3 transition font-medium">
                        <span>🚪</span><span>Logout</span>
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              /* Guest - Login/Register Buttons */
              <div className="flex items-center space-x-3">
                <Link to="/login" className="text-gray-700 hover:text-primary-600 font-medium text-sm transition px-4 py-2 rounded-full hover:bg-primary-50">
                  Login
                </Link>
                <Link to="/register" className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-2.5 rounded-full text-sm font-semibold transition shadow-lg hover:shadow-xl transform hover:-translate-y-0.5">
                  Register
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden text-gray-700 hover:text-primary-600 p-2 rounded-lg hover:bg-primary-50 transition"
          >
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              {isMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden border-t border-gray-100 py-4 bg-white">
            {user ? (
              <>
                <div className="px-4 py-3 bg-primary-50 rounded-lg mb-3 mx-2">
                  <p className="font-semibold text-gray-900">{user.name}</p>
                  <p className="text-xs text-gray-500">{user.email}</p>
                </div>
                <Link to="/products" onClick={() => setIsMenuOpen(false)} className="block px-4 py-3 hover:bg-gray-50 text-gray-700">🛍️ All Products</Link>

                {/* Mobile Categories */}
                <div className="px-4 py-2">
                  <p className="text-xs font-bold text-gray-400 uppercase mb-2">Categories</p>
                  {categories.slice(0, 6).map((cat) => (
                    <Link
                      key={cat.name}
                      to={`/products?category=${cat.name}`}
                      onClick={() => setIsMenuOpen(false)}
                      className="block px-3 py-2 hover:bg-gray-50 text-gray-600 text-sm rounded-lg"
                    >
                      {cat.name}
                    </Link>
                  ))}
                </div>

                {/* Mobile Cart with Context */}
                <Link to="/cart" onClick={() => setIsMenuOpen(false)} className="block px-4 py-3 hover:bg-gray-50 text-gray-700">
                  🛒 Cart {totalQuantity > 0 && `(${totalQuantity})`}
                </Link>
                <Link to="/profile" onClick={() => setIsMenuOpen(false)} className="block px-4 py-3 hover:bg-gray-50 text-gray-700">👤 Profile</Link>
                <Link to="/orders" onClick={() => setIsMenuOpen(false)} className="block px-4 py-3 hover:bg-gray-50 text-gray-700">📦 Orders</Link>
                <button onClick={handleLogout} className="w-full text-left px-4 py-3 hover:bg-primary-50 text-primary-600 font-medium mt-2 border-t border-gray-100">🚪 Logout</button>
              </>
            ) : (
              <>
                <Link to="/products" onClick={() => setIsMenuOpen(false)} className="block px-4 py-3 hover:bg-gray-50 text-gray-700">🛍️ All Products</Link>

                {/* Mobile Categories */}
                <div className="px-4 py-2">
                  <p className="text-xs font-bold text-gray-400 uppercase mb-2">Categories</p>
                  {categories.slice(0, 6).map((cat) => (
                    <Link
                      key={cat.name}
                      to={`/categories?category=${cat.name}`}
                      onClick={() => setIsMenuOpen(false)}
                      className="block px-3 py-2 hover:bg-gray-50 text-gray-600 text-sm rounded-lg"
                    >
                      {cat.name}
                    </Link>
                  ))}
                  <Link
                    to="/categories"
                    onClick={() => setIsMenuOpen(false)}
                    className="block px-3 py-2 text-primary-600 font-semibold text-sm rounded-lg mt-1"
                  >
                    View All Categories →
                  </Link>
                </div>

                <div className="flex flex-col space-y-2 px-4 pt-3 mt-3 border-t border-gray-100">
                  <Link to="/login" onClick={() => setIsMenuOpen(false)} className="text-center border-2 border-primary-600 text-primary-600 py-3 rounded-full font-semibold hover:bg-primary-50 transition">
                    Login
                  </Link>
                  <Link to="/register" onClick={() => setIsMenuOpen(false)} className="text-center bg-primary-600 hover:bg-primary-700 text-white py-3 rounded-full font-semibold transition shadow-lg">
                    Register
                  </Link>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}