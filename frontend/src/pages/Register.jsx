// Register.jsx
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";

export default function Register() {
  const [step, setStep] = useState(1); // 1: Registration Form, 2: OTP Verification
  const [form, setForm] = useState({
    name: "",
    email: "",
    contactNumber: "",
    password: "",
    confirmPassword: "",
  });
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  // Step 1: Validate form and send OTP
  const handleSendOTP = async (e) => {
    e.preventDefault();

    // Validate all fields
    if (!form.name || !form.email || !form.password || !form.confirmPassword) {
      return toast.error("All fields are required");
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.email)) {
      return toast.error("Please enter a valid email");
    }

    // Password validation
    if (form.password.length < 6) {
      return toast.error("Password must be at least 6 characters");
    }

    if (form.password !== form.confirmPassword) {
      return toast.error("Passwords do not match");
    }

    setLoading(true);

    try {
      const res = await axios.post("/auth/send-otp", {
        name: form.name,
        email: form.email,
      });

      toast.success(res.data?.message || "OTP sent to your email");
      setStep(2);
    } catch (err) {
      const errorMessage = err.response?.data?.message || "Failed to send OTP";
      toast.error(errorMessage);
      console.error("Send OTP error:", err);
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Verify OTP and auto-register
  const handleVerifyOTPAndRegister = async (e) => {
    e.preventDefault();

    if (!otp || otp.length !== 4) {
      return toast.error("Please enter a valid 4-digit OTP");
    }

    setLoading(true);

    try {
      // First verify OTP
      const verifyRes = await axios.post("/auth/verify-otp", {
        email: form.email,
        otp: otp,
      });

      // If OTP verified, auto-register
      if (verifyRes.data?.verified) {
        const registerRes = await axios.post(
          "/auth/register",
          {
            name: form.name,
            email: form.email,
            contactNumber: form.contactNumber,
            password: form.password,
          },
          {
            withCredentials: true,
            headers: {
              "Content-Type": "application/json",
            },
          }
        );

        toast.success(registerRes.data?.message || "Registration successful");
        
        // Redirect to login page after successful registration
        setTimeout(() => {
          navigate("/login");
        }, 1500);
      }
    } catch (err) {
      // If OTP verification fails
      if (err.response?.data?.message && !err.response?.data?.verified) {
        toast.error(err.response.data.message || "Invalid OTP");
      } else {
        // If registration fails
        const errorMessage = err.response?.data?.message || "Registration failed";
        toast.error(errorMessage);
      }
      console.error("Error:", err);
    } finally {
      setLoading(false);
    }
  };

  // Resend OTP
  const handleResendOTP = async () => {
    setLoading(true);

    try {
      const res = await axios.post("/auth/send-otp", {
        name: form.name,
        email: form.email,
      });

      toast.success("OTP resent to your email");
    } catch (err) {
      const errorMessage = err.response?.data?.message || "Failed to resend OTP";
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-20 px-4">
      <h1 className="text-2xl font-semibold mb-6">
        {step === 1 && "Register"}
        {step === 2 && "Verify OTP"}
      </h1>

      {/* Step 1: Complete Registration Form */}
      {step === 1 && (
        <form onSubmit={handleSendOTP} className="flex flex-col gap-3.5">
          <input
            type="text"
            placeholder="Name *"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="px-3 py-2.5 border border-gray-300 rounded-lg text-sm outline-none focus:border-gray-500 w-full"
          />

          <input
            type="email"
            placeholder="Email *"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="px-3 py-2.5 border border-gray-300 rounded-lg text-sm outline-none focus:border-gray-500 w-full"
          />

          <input
            type="tel"
            placeholder="Contact Number (optional)"
            value={form.contactNumber}
            onChange={(e) =>
              setForm({ ...form, contactNumber: e.target.value })
            }
            className="px-3 py-2.5 border border-gray-300 rounded-lg text-sm outline-none focus:border-gray-500 w-full"
          />

          <input
            type="password"
            placeholder="Password * (min 6 characters)"
            required
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="px-3 py-2.5 border border-gray-300 rounded-lg text-sm outline-none focus:border-gray-500 w-full"
          />

          <input
            type="password"
            placeholder="Confirm Password *"
            required
            value={form.confirmPassword}
            onChange={(e) =>
              setForm({ ...form, confirmPassword: e.target.value })
            }
            className="px-3 py-2.5 border border-gray-300 rounded-lg text-sm outline-none focus:border-gray-500 w-full"
          />

          <button
            type="submit"
            disabled={loading}
            className="py-2.5 bg-black text-white rounded-lg text-sm disabled:opacity-50 mt-2"
          >
            {loading ? "Sending OTP..." : "Register & Verify Email"}
          </button>
        </form>
      )}

      {/* Step 2: OTP Verification */}
      {step === 2 && (
        <form onSubmit={handleVerifyOTPAndRegister} className="flex flex-col gap-3.5">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-2">
            <p className="text-sm text-blue-700">
              We've sent a 4-digit OTP to <strong>{form.email}</strong>
            </p>
            <p className="text-sm text-blue-600 mt-1">
              Hello <strong>{form.name}</strong>, please verify your email to complete registration.
            </p>
          </div>

          {/* Show form summary */}
          <div className="bg-gray-50 rounded-lg p-3 text-sm">
            <p className="text-gray-600 mb-1"><strong>Registration Summary:</strong></p>
            <p className="text-gray-500">Name: {form.name}</p>
            <p className="text-gray-500">Email: {form.email}</p>
            {form.contactNumber && (
              <p className="text-gray-500">Contact: {form.contactNumber}</p>
            )}
          </div>

          <input
            type="text"
            placeholder="Enter 4-digit OTP"
            required
            maxLength={4}
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
            className="px-3 py-2.5 border border-gray-300 rounded-lg text-sm outline-none focus:border-gray-500 w-full text-center text-2xl tracking-widest"
          />

          <button
            type="submit"
            disabled={loading || otp.length !== 4}
            className="py-2.5 bg-black text-white rounded-lg text-sm disabled:opacity-50"
          >
            {loading ? "Verifying & Creating Account..." : "Verify & Complete Registration"}
          </button>

          <div className="flex justify-between">
            <button
              type="button"
              onClick={handleResendOTP}
              disabled={loading}
              className="text-sm text-gray-500 hover:text-black"
            >
              Didn't receive OTP? Resend
            </button>

            <button
              type="button"
              onClick={() => setStep(1)}
              className="text-sm text-gray-500 hover:text-black"
            >
              ← Edit details
            </button>
          </div>
        </form>
      )}

      <p className="mt-4 text-sm text-gray-500">
        Already have an account?{" "}
        <Link to="/login" className="text-black">
          Login
        </Link>
      </p>
    </div>
  );
}