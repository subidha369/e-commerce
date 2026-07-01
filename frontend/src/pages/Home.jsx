import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import ProductCard from "../components/ProductCard.jsx";

export default function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [currentBanner, setCurrentBanner] = useState(0);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await axios.get("/products");
        // Handle the new API response format
        if (res.data.success) {
          setProducts(res.data.products);
        } else if (Array.isArray(res.data)) {
          // Fallback for old API format
          setProducts(res.data);
        } else {
          setProducts([]);
        }
      } catch (error) {
        console.error("Error fetching products:", error);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentBanner((prev) => (prev + 1) % 3);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  // Safely filter products - ensure products is an array
  const filtered = Array.isArray(products) ? products.filter((p) =>
    p.name?.toLowerCase().includes(search.toLowerCase())
  ) : [];

  const featuredProducts = filtered.slice(0, 8);
  const newArrivals = Array.isArray(products) ? [...products].slice(-4).reverse() : [];

  

  return (
    <div className="min-h-screen bg-white overflow-hidden">
      
    

      {/* ========== SECTION 2: HERO SECTION - COMPACT & FITS WITHOUT SCROLLING ========== */}
      <section className="relative bg-white text-gray-900 overflow-hidden border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 relative z-10">
          <div className="grid lg:grid-cols-2 gap-10 items-center">
            <div className="space-y-5">
              <div className="inline-flex items-center gap-2 bg-red-50 rounded-full px-4 py-2 text-sm font-medium border border-red-100">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                <span className="text-gray-700 font-semibold">New Collection 2026</span>
              </div>

              <h1 className="text-4xl lg:text-6xl font-black leading-tight tracking-tight text-gray-900">
                Discover
                <br />
                <span className="text-primary-600">Next-Gen</span>
                <br />
                Gadgets
              </h1>

              <p className="text-base lg:text-lg text-gray-600 max-w-lg leading-relaxed">
                Shop the latest tech with exclusive deals. From smartphones to smart homes — we have everything you need.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <Link
                  to="/products"
                  className="group inline-flex items-center justify-center bg-primary-600 text-white px-7 py-4 rounded-full font-bold text-base hover:bg-primary-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 active:scale-95"
                >
                  Shop Now
                  <span className="ml-2 group-hover:translate-x-1 transition-transform duration-300">→</span>
                </Link>
               
              </div>

              <div className="flex flex-wrap items-center gap-6 text-gray-500 text-xs pt-3">
                <div className="flex items-center space-x-2">
                  <span className="text-xl">🚚</span>
                  <span className="font-medium">Free Shipping</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-xl">🔒</span>
                  <span className="font-medium">Secure Payment</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-xl">↩️</span>
                  <span className="font-medium">30-Day Returns</span>
                </div>
              </div>
            </div>

            <div className="hidden lg:flex justify-center">
              <div className="relative">
                <div className="absolute inset-0 bg-primary-100 rounded-full blur-3xl opacity-50"></div>
                <div className="relative bg-white rounded-2xl p-6 border border-gray-100 shadow-xl">
                  <div className="text-center">
                  <img
                      src="./image.png"
                      alt=""
                      className="w-full h-50 object-cover rounded-lg mb-4"
                    />
                    <p className="text-2xl font-bold text-gray-900 mb-2">Premium Tech</p>
                    <p className="text-gray-500 text-base mb-3">Starting from रू 49</p>
                    <div className="flex justify-center gap-2">
                      <span className="w-2 h-2 bg-primary-500 rounded-full"></span>
                      <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                      <span className="w-2 h-2 bg-purple-500 rounded-full"></span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========== SECTION 3: FEATURES SECTION ========== */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { icon: "🚚", title: "Free Delivery", desc: "On orders above रू 50" },
              { icon: "💯", title: "Quality Assurance", desc: "100% genuine products" },
              { icon: "💬", title: "24/7 Support", desc: "Dedicated customer service" },
            ].map((feature, i) => (
              <div key={i} className="group text-center p-8 rounded-2xl bg-white hover:shadow-xl transition-all duration-300 border border-gray-100 hover:border-primary-200 hover:-translate-y-1">
                <span className="text-5xl block mb-4 group-hover:scale-110 transition-transform duration-300 inline-block">{feature.icon}</span>
                <h3 className="text-xl font-bold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-gray-500">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========== SECTION 4: CATEGORIES SECTION ========== */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <span className="text-primary-600 font-semibold text-xs uppercase tracking-widest mb-3 block">Explore</span>
            <h2 className="text-5xl lg:text-4xl font-black text-gray-900 mb-4">
              Shop by <span className="text-primary-600">Category</span>
            </h2>
            <p className="text-gray-500 max-w-2xl mx-auto text-base">
              Browse our wide range of categories curated just for you
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { icon: "📱", name: "Smartphones", count: "120+ items" },
              { icon: "💻", name: "Laptops", count: "85+ items" },
              { icon: "🎧", name: "Audio", count: "200+ items" },
              { icon: "⌚", name: "Wearables", count: "65+ items" },
              { icon: "🏠", name: "Smart Home", count: "95+ items" },
              { icon: "🎮", name: "Gaming", count: "150+ items" },
              { icon: "📷", name: "Cameras", count: "70+ items" },
              { icon: "🔌", name: "Accessories", count: "300+ items" },
            ].map((cat, i) => (
              <Link
                key={i}
                to={`/products?category=${cat.name}`}
                className="group bg-white rounded-2xl p-6 text-center hover:shadow-lg transition-all duration-300 border border-gray-100 hover:border-primary-300 hover:-translate-y-1"
              >
                <span className="text-4xl block mb-3 group-hover:scale-110 transition-transform duration-300 inline-block">
                  {cat.icon}
                </span>
                <h3 className="font-bold text-gray-900 group-hover:text-primary-600 transition-colors text-sm sm:text-base">{cat.name}</h3>
                <p className="text-xs text-gray-500 mt-1 font-medium">{cat.count}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ========== SECTION 5: FEATURED PRODUCTS ========== */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          <div className="text-center mb-10">
            <span className="text-primary-600 font-semibold text-xs uppercase tracking-widest mb-3 block">Handpicked</span>
            <h2 className="text-4xl lg:text-4xl font-black text-gray-900 mb-4">
              Featured <span className="text-primary-600">Products</span>
            </h2>
            <p className="text-gray-500 max-w-2xl mx-auto text-base">
              Discover our handpicked selection of top-rated gadgets and accessories
            </p>
          </div>

          <div className="max-w-xl mx-auto mb-10">
            <div className="relative">
              <input
                type="text"
                placeholder="Search products..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full px-6 py-4 pl-14 rounded-full border-2 border-gray-200 hover:border-primary-300 focus:border-primary-600 focus:outline-none text-gray-900 bg-white shadow-md hover:shadow-lg focus:shadow-xl transition-all duration-300 text-base"
              />
              <span className="absolute left-5 top-1/2 -translate-y-1/2 text-xl">🔍</span>
            </div>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <div className="w-14 h-14 border-4 border-gray-200 border-t-primary-600 rounded-full animate-spin mx-auto"></div>
              <p className="text-gray-500 mt-5 text-base">Loading amazing products...</p>
            </div>
          ) : featuredProducts.length === 0 ? (
            <div className="text-center py-12">
              <span className="text-7xl block mb-5">📦</span>
              <p className="text-gray-500 text-lg">No products found. Try a different search!</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {featuredProducts.map((p) => (
                  <ProductCard key={p._id} product={p} />
                ))}
              </div>

              {filtered.length > 8 && (
                <div className="text-center mt-10">
                  <Link
                    to="/products"
                    className="group inline-flex items-center bg-primary-600 text-white px-8 py-3 rounded-full font-bold text-base hover:bg-primary-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 active:scale-95"
                  >
                    View All Products
                    <span className="ml-2 group-hover:translate-x-1 transition-transform duration-300">→</span>
                  </Link>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* ========== SECTION 6: DEALS & OFFERS ========== */}
      <section className="py-16 bg-gray-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <span className="inline-flex items-center gap-2 bg-primary-600/20 rounded-full px-4 py-1.5 text-primary-300 text-xs font-semibold mb-4">
              <span className="w-1.5 h-1.5 bg-primary-400 rounded-full animate-pulse"></span>
              LIMITED TIME ONLY
            </span>
            <h2 className="text-4xl lg:text-4xl font-black mb-4">
              🔥 Hot <span className="text-primary-400">Deals</span>
            </h2>
            <p className="text-gray-400 max-w-2xl mx-auto text-base">
              Grab these exclusive offers before they're gone
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              { discount: "50% OFF", title: "Smartphones", code: "PHONE50", color: "from-primary-600 to-red-700" },
              { discount: "30% OFF", title: "Audio Devices", code: "AUDIO30", color: "from-purple-600 to-blue-700" },
              { discount: "40% OFF", title: "Accessories", code: "ACC40", color: "from-blue-600 to-cyan-700" },
            ].map((deal, i) => (
              <div key={i} className={`group bg-gradient-to-br ${deal.color} rounded-2xl p-8 text-center hover:scale-105 hover:-translate-y-2 transition-all duration-500 shadow-xl`}>
                <span className="text-4xl font-black block mb-3 drop-shadow-lg">{deal.discount}</span>
                <h3 className="text-xl font-bold mb-4">{deal.title}</h3>
                <p className="text-white/80 mb-5 text-sm">Use code:</p>
                <span className="inline-block font-bold bg-white/10 backdrop-blur-md px-5 py-2 rounded-full text-base border border-white/20">
                  {deal.code}
                </span>
                <Link
                  to="/products"
                  className="block mt-6 bg-white text-gray-900 px-6 py-2.5 rounded-full font-bold text-sm hover:bg-gray-100 transition-all duration-300 shadow-lg hover:shadow-xl"
                >
                  Shop Now →
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========== SECTION 7: NEW ARRIVALS ========== */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <span className="text-primary-600 font-semibold text-xs uppercase tracking-widest mb-3 block">JUST DROPPED</span>
            <h2 className="text-4xl lg:text-4xl font-black text-gray-900 mb-4">
              New <span className="text-primary-600">Arrivals</span>
            </h2>
            <p className="text-gray-500 max-w-2xl mx-auto text-base">
              Be the first to get the latest gadgets
            </p>
          </div>

          {newArrivals.length > 0 ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {newArrivals.map((p) => (
                  <ProductCard key={p._id} product={p} />
                ))}
              </div>

              {/* View All Button */}
              <div className="text-center mt-10">
                <Link
                  to="/new-arrivals"
                  className="inline-flex items-center gap-2 text-primary-600 font-semibold hover:text-primary-700 transition-colors duration-300 group"
                >
                  View All New Arrivals
                  <span className="group-hover:translate-x-1 transition-transform duration-300">→</span>
                </Link>
              </div>
            </>
          ) : (
            <div className="text-center py-12">
              <span className="text-7xl block mb-5">📦</span>
              <p className="text-gray-500 text-lg">New products coming soon!</p>
            </div>
          )}
        </div>
      </section>

      {/* ========== SECTION 8: TESTIMONIALS ========== */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <span className="text-primary-600 font-semibold text-xs uppercase tracking-widest mb-3 block">Testimonials</span>
            <h2 className="text-4xl lg:text-4xl font-black text-gray-900 mb-4">
              What Our <span className="text-primary-600">Customers</span> Say
            </h2>
            <p className="text-gray-500 max-w-2xl mx-auto text-base">
              Trusted by thousands of happy customers
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              { name: "Sita Sharma", role: "Verified Buyer", text: "Amazing quality products! The delivery was super fast and the packaging was excellent. Highly recommended!", rating: 5 },
              { name: "Rajesh Thapa", role: "Tech Enthusiast", text: "Best online store for gadgets in Nepal. Great prices and authentic products. Will definitely shop again!", rating: 5 },
              { name: "Anita Gurung", role: "Regular Customer", text: "Customer service is outstanding. They helped me choose the perfect laptop for my needs. Very satisfied!", rating: 4 },
            ].map((testimonial, i) => (
              <div key={i} className="bg-white rounded-2xl p-6 border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                <div className="flex mb-4 gap-1">
                  {[...Array(testimonial.rating)].map((_, j) => (
                    <span key={j} className="text-yellow-500 text-lg">⭐</span>
                  ))}
                </div>
                <p className="text-gray-600 mb-5 italic leading-relaxed text-sm">"{testimonial.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary-600 rounded-full flex items-center justify-center text-white font-bold text-base">
                    {testimonial.name.charAt(0)}
                  </div>
                  <div>
                    <p className="font-bold text-gray-900 text-sm">{testimonial.name}</p>
                    <p className="text-xs text-gray-500">{testimonial.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========== SECTION 9: NEWSLETTER ========== */}
      <section className="py-16 bg-white">
        <div className="max-w-4xl mx-auto text-center px-4">
          <div className="inline-block p-3 bg-red-50 rounded-full shadow-lg mb-6">
            <span className="text-4xl">📧</span>
          </div>
          <h2 className="text-3xl lg:text-4xl font-black text-gray-900 mb-3">
            Subscribe to Our Newsletter
          </h2>
          <p className="text-gray-500 mb-8 text-base max-w-md mx-auto">
            Get the latest updates on new products and upcoming deals
          </p>
          <div className="flex flex-col sm:flex-row gap-3 max-w-lg mx-auto">
            <input
              type="email"
              placeholder="Enter your email"
              className="flex-1 px-6 py-4 rounded-full border-2 border-gray-200 hover:border-primary-300 focus:border-primary-600 text-gray-900 bg-white focus:outline-none focus:ring-4 focus:ring-red-100 transition-all duration-300 shadow-md text-base"
            />
            <button className="bg-primary-600 text-white px-8 py-4 rounded-full font-bold text-base hover:bg-primary-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 active:scale-95">
              Subscribe
            </button>
          </div>
        </div>
      </section>

      {/* ========== SECTION 10: CTA SECTION ========== */}
      <section className="py-16 bg-primary-600 text-white">
        <div className="max-w-4xl mx-auto text-center px-4">
          <h2 className="text-4xl lg:text-4xl font-black mb-4 text-white">
            Ready to Upgrade Your Tech?
          </h2>
          <p className="text-lg text-white/80 mb-8 font-light">Join thousands of satisfied customers today.</p>
          <Link
            to="/register"
            className="group inline-flex items-center bg-white text-primary-600 px-10 py-4 rounded-full font-bold text-lg hover:bg-gray-100 transition-all duration-300 shadow-xl transform hover:scale-105 active:scale-95"
          >
            Get Started Now
            <span className="ml-2 group-hover:translate-x-1 transition-transform duration-300">🚀</span>
          </Link>
        </div>
      </section>

      {/* ========== SECTION 11: FOOTER ========== */}
      <footer className="bg-gray-900 text-gray-400 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8 mb-10">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <span className="text-2xl">⚡</span>
                <h3 className="text-white text-xl font-black">GadgetHubs</h3>
              </div>
              <p className="text-sm leading-relaxed">Your one-stop shop for premium gadgets and tech accessories.</p>
            </div>
            <div>
              <h4 className="text-white font-bold mb-4 text-xs uppercase tracking-wider">Quick Links</h4>
              <ul className="space-y-2 text-sm">
                <li><Link to="/products" className="hover:text-primary-400 transition-colors">→ Products</Link></li>
                <li><Link to="/deals" className="hover:text-primary-400 transition-colors">→ Deals</Link></li>
                <li><Link to="/new-arrivals" className="hover:text-primary-400 transition-colors">→ New Arrivals</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-bold mb-4 text-xs uppercase tracking-wider">Customer Service</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-primary-400 transition-colors">→ Contact Us</a></li>
                <li><a href="#" className="hover:text-primary-400 transition-colors">→ Shipping Policy</a></li>
                <li><a href="#" className="hover:text-primary-400 transition-colors">→ Returns & Exchanges</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-bold mb-4 text-xs uppercase tracking-wider">Follow Us</h4>
              <div className="flex space-x-3">
                <a href="#" className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center text-xl hover:bg-primary-600 hover:text-white transition-all duration-300">📘</a>
                <a href="#" className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center text-xl hover:bg-primary-600 hover:text-white transition-all duration-300">📷</a>
                <a href="#" className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center text-xl hover:bg-primary-600 hover:text-white transition-all duration-300">🐦</a>
              </div>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-6 text-center">
            <p className="text-gray-500 text-xs">© 2026 GadgetHubs. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}