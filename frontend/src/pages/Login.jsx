import { useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Direct API call to login endpoint
      const res = await axios.post(
        "/auth/login",
        {
          email: form.email,
          password: form.password
        },
        {
          withCredentials: true, // Important for cookies
          headers: {
            "Content-Type": "application/json"
          }
        }
      );

      
      
      // Optional: Fetch cart if needed (cart will be associated with user via cookies)
      if (res.status === 200) {
        try {
          await axios.get("/cart", {
            withCredentials: true
          });
          // Cart data can be stored in React state/context if needed
        } catch (cartErr) {
          console.log("Cart fetch optional:", cartErr.message);
        }
      }

     toast.success("Login successful");

const loggedInUser = res.data.user;

// Admin redirect
if (loggedInUser.role === "admin") {
  navigate("/admin", { replace: true });
} else {
  navigate("/", { replace: true });
}
      
    } catch (err) {
      const errorMessage = err.response?.data?.message || "Login failed";
      toast.error(errorMessage);
      console.error("Login error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-20 px-4">
      <h1 className="text-2xl font-semibold mb-6">Login</h1>

      <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
        
        <input 
          type="email" 
          placeholder="Email" 
          required
          value={form.email} 
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          className="px-3 py-2.5 border border-gray-300 rounded-lg text-sm outline-none focus:border-gray-500 w-full"
        />

        <input 
          type="password" 
          placeholder="Password" 
          required
          value={form.password} 
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          className="px-3 py-2.5 border border-gray-300 rounded-lg text-sm outline-none focus:border-gray-500 w-full"
        />

        <button 
          type="submit" 
          disabled={loading}
          className="py-2.5 bg-black text-white rounded-lg text-sm disabled:opacity-50"
        >
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>

      {/* Added Forgot Password link */}
      <div className="mt-4 text-center">
        <Link 
          to="/forgot-password" 
          className="text-sm text-red-600 hover:text-red-700 hover:underline"
        >
          Forgot Password?
        </Link>
      </div>

      <p className="mt-4 text-sm text-gray-500 text-center">
        No account? <Link to="/register" className="text-black hover:underline">Register</Link>
      </p>
    </div>
  );
}