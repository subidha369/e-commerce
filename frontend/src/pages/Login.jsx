import { useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";

// ✅ Create axios instance with default config
const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json'
  }
});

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
      // ✅ Send login request
      const res = await api.post("/auth/login", {
        email: form.email,
        password: form.password
      });

      console.log('✅ Login successful:', res.data);

      // ✅ Store user data in localStorage (optional)
      if (res.data.user) {
        localStorage.setItem('user', JSON.stringify(res.data.user));
      }

      toast.success("Login successful");

      const loggedInUser = res.data.user;

      // ✅ Redirect based on role
      if (loggedInUser?.role === "admin") {
        navigate("/admin", { replace: true });
      } else {
        navigate(from, { replace: true });
      }
      
    } catch (err) {
      console.error('❌ Login error:', err.response?.data || err.message);
      
      // ✅ Better error messages
      let errorMessage = "Login failed";
      if (err.response?.data?.message) {
        errorMessage = err.response.data.message;
      } else if (err.code === 'ERR_NETWORK') {
        errorMessage = "Cannot connect to server. Please check if backend is running.";
      }
      
      toast.error(errorMessage);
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
          className="py-2.5 bg-black text-white rounded-lg text-sm disabled:opacity-50 hover:bg-gray-800 transition-colors"
        >
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>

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