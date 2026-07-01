// App.jsx - Simplified version
import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { getMe } from "./services/authService";
import { getCart } from "./services/cartService";
import AppRoutes from "./routes/AppRoutes.jsx";
import Navbar from "./components/Navbar.jsx";
import PromoBanner from "./components/PromoBanner.jsx";
import { useCart } from "./context/CartContext.jsx"; // ✅ Import useCart

function App() {
  const [loading, setLoading] = useState(true);
  const location = useLocation();
  const { fetchCart, setUser } = useCart(); // ✅ Use cart context

  useEffect(() => {
    const initializeApp = async () => {
      setLoading(true);
      try {
        // ✅ Check if user is logged in
        const userRes = await getMe().catch(() => null);
        if (userRes?.data?.user) {
          setUser(userRes.data.user);
          // ✅ Fetch cart from context instead of local state
          await fetchCart();
        }
      } catch (error) {
        console.error("App initialization error:", error);
      } finally {
        setLoading(false);
      }
    };
    initializeApp();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 font-medium">Loading...</p>
        </div>
      </div>
    );
  }

  const isAdminRoute = location.pathname.startsWith('/admin');

  return (
    <>
      {!isAdminRoute && <PromoBanner />}
      {!isAdminRoute && <Navbar />} {/* ✅ Remove cartCount prop */}
      <AppRoutes />
    </>
  );
}

export default App;