
import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { getMe } from "./services/authService";
import { getCart } from "./services/cartService";
import AppRoutes from "./routes/AppRoutes.jsx";
import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";
import { useCart } from "./context/CartContext.jsx";
import PromoBanner from "./components/PromoBanner.jsx";
import About from "./pages/About";

function App() {
  const [loading, setLoading] = useState(true);
  const location = useLocation();
  const { fetchCart, setUser } = useCart();

  useEffect(() => {
    const initializeApp = async () => {
      setLoading(true);

      try {
        const userRes = await getMe().catch(() => null);

        if (userRes?.data?.user) {
          setUser(userRes.data.user);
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
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black mx-auto"></div>
          <p className="mt-4 text-gray-600 font-medium">Loading...</p>
        </div>
      </div>
    );
  }

  const isAdminRoute = location.pathname.startsWith("/admin");

  return (
    <>
     <PromoBanner />
      {!isAdminRoute && <Navbar />}

      <AppRoutes />

      {!isAdminRoute && <Footer />}
    </>
  );
}

export default App;
