
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";

export default function Register() {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    name: "",
    email: "",
    contactNumber: "",
    password: "",
    confirmPassword: "",
  });

  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const navigate = useNavigate();

  const handleSendOTP = async (e) => {
    e.preventDefault();

    if (
      !form.name.trim() ||
      !form.email.trim() ||
      !form.password ||
      !form.confirmPassword
    ) {
      return toast.error("Please fill in all required fields");
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(form.email)) {
      return toast.error("Please enter a valid email");
    }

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
      const errorMessage =
        err.response?.data?.message || "Failed to send OTP";

      toast.error(errorMessage);
      console.error("Send OTP error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTPAndRegister = async (e) => {
    e.preventDefault();

    if (!otp || otp.length !== 4) {
      return toast.error("Please enter a valid 4-digit OTP");
    }

    setLoading(true);

    try {
      const verifyRes = await axios.post("/auth/verify-otp", {
        email: form.email,
        otp,
      });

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

        toast.success(
          registerRes.data?.message || "Registration successful"
        );

        setTimeout(() => {
          navigate("/login");
        }, 1500);
      } else {
        toast.error("OTP verification failed");
      }
    } catch (err) {
      const errorMessage =
        err.response?.data?.message || "Registration failed";

      toast.error(errorMessage);
      console.error("Registration error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleResendOTP = async () => {
    setLoading(true);

    try {
      await axios.post("/auth/send-otp", {
        name: form.name,
        email: form.email,
      });

      toast.success("OTP resent to your email");
    } catch (err) {
      const errorMessage =
        err.response?.data?.message || "Failed to resend OTP";

      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const EyeIcon = ({ visible }) => (
    visible ? (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M3 3l18 18" />
        <path d="M10.6 10.6a2 2 0 002.8 2.8" />
        <path d="M9.9 5.2A10.8 10.8 0 0112 5c5 0 9 4 10 7-0.4 1.2-1.3 2.5-2.5 3.5" />
        <path d="M6.2 6.2C3.8 7.6 2.4 9.6 2 12c1 3 5 7 10 7 1.2 0 2.3-.2 3.3-.6" />
      </svg>
    ) : (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7z" />
        <circle cx="12" cy="12" r="3" />
      </svg>
    )
  );

  const inputClass =
    "w-full px-4 py-3 border border-gray-300 rounded-lg text-sm outline-none focus:border-gray-900 focus:ring-2 focus:ring-gray-100 transition";

  return (
    <div className="min-h-[75vh] flex items-center justify-center bg-gray-50 px-4 py-12">
      <div className="w-full max-w-md bg-white border border-gray-200 rounded-2xl shadow-sm p-7 sm:p-9">

        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">
            {step === 1 ? "Create Account" : "Verify Your Email"}
          </h1>

          <p className="text-sm text-gray-500 mt-2">
            {step === 1
              ? "Join GadgetHub and discover your next upgrade"
              : "One more step to complete your registration"}
          </p>
        </div>

        {step === 1 && (
          <form onSubmit={handleSendOTP} className="flex flex-col gap-5">

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Full Name
              </label>
              <input
                type="text"
                placeholder="Enter your full name"
                required
                value={form.name}
                onChange={(e) =>
                  setForm({ ...form, name: e.target.value })
                }
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email Address
              </label>
              <input
                type="email"
                placeholder="Enter your email"
                required
                value={form.email}
                onChange={(e) =>
                  setForm({ ...form, email: e.target.value })
                }
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Phone Number
              </label>
              <input
                type="tel"
                placeholder="Enter your phone number"
                value={form.contactNumber}
                onChange={(e) =>
                  setForm({ ...form, contactNumber: e.target.value })
                }
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>

              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Minimum 6 characters"
                  required
                  value={form.password}
                  onChange={(e) =>
                    setForm({ ...form, password: e.target.value })
                  }
                  className={`${inputClass} pr-12`}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-black"
                >
                  <EyeIcon visible={showPassword} />
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Confirm Password
              </label>

              <div className="relative">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Re-enter your password"
                  required
                  value={form.confirmPassword}
                  onChange={(e) =>
                    setForm({ ...form, confirmPassword: e.target.value })
                  }
                  className={`${inputClass} pr-12`}
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                  aria-label={
                    showConfirmPassword
                      ? "Hide confirm password"
                      : "Show confirm password"
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-black"
                >
                  <EyeIcon visible={showConfirmPassword} />
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors mt-1"
            >
              {loading ? "Sending OTP..." : "Continue"}
            </button>
          </form>
        )}

        {step === 2 && (
          <form
            onSubmit={handleVerifyOTPAndRegister}
            className="flex flex-col gap-5"
          >
            <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
              <p className="text-sm text-gray-700">
                We've sent a 4-digit verification code to:
              </p>
              <p className="font-semibold text-gray-900 mt-1 break-all">
                {form.email}
              </p>
              <p className="text-sm text-gray-500 mt-2">
                Hello {form.name}, verify your email to complete your account.
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2 text-center">
                Enter Verification Code
              </label>

              <input
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                placeholder="----"
                required
                maxLength={4}
                value={otp}
                onChange={(e) =>
                  setOtp(e.target.value.replace(/\D/g, ""))
                }
                className="w-full px-4 py-4 border border-gray-300 rounded-lg text-center text-2xl font-semibold tracking-[0.7em] outline-none focus:border-gray-900 focus:ring-2 focus:ring-gray-100 transition"
              />
            </div>

            <button
              type="submit"
              disabled={loading || otp.length !== 4}
              className="w-full py-3 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? "Creating Account..." : "Verify & Create Account"}
            </button>

            <div className="flex justify-between items-center gap-3">
              <button
                type="button"
                onClick={handleResendOTP}
                disabled={loading}
                className="text-sm text-gray-600 hover:text-black hover:underline disabled:opacity-50"
              >
                Resend OTP
              </button>

              <button
                type="button"
                onClick={() => {
                  setStep(1);
                  setOtp("");
                }}
                disabled={loading}
                className="text-sm text-gray-600 hover:text-black hover:underline"
              >
                Edit Details
              </button>
            </div>
          </form>
        )}

        <div className="border-t border-gray-200 mt-7 pt-6">
          <p className="text-sm text-gray-500 text-center">
            Already have an account?{" "}
            <Link
              to="/login"
              className="text-black font-semibold hover:underline"
            >
              Sign In
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
}
