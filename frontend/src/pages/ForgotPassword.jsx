
import { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import {
  LockKeyhole,
  Mail,
  ShieldCheck,
  KeyRound,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

function ForgotPassword() {
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  const handleSendOTP = async (e) => {
    e.preventDefault();

    setLoading(true);
    setMessage({ type: "", text: "" });

    try {
      await axios.post("/auth/forgot-password", { email });

      setMessage({
        type: "success",
        text: "OTP sent to your email address!",
      });

      setStep(2);
    } catch (err) {
      setMessage({
        type: "error",
        text: err.response?.data?.message || "Failed to send OTP",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();

    setLoading(true);
    setMessage({ type: "", text: "" });

    try {
      await axios.post("/auth/verify-reset-otp", { email, otp });

      setMessage({
        type: "success",
        text: "OTP verified! You can now set your new password.",
      });

      setStep(3);
    } catch (err) {
      setMessage({
        type: "error",
        text: err.response?.data?.message || "Invalid OTP",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      setMessage({
        type: "error",
        text: "Passwords do not match",
      });
      return;
    }

    if (newPassword.length < 6) {
      setMessage({
        type: "error",
        text: "Password must be at least 6 characters",
      });
      return;
    }

    setLoading(true);
    setMessage({ type: "", text: "" });

    try {
      await axios.post("/auth/reset-password", {
        email,
        otp,
        newPassword,
      });

      setMessage({
        type: "success",
        text: "Password reset successful! Redirecting to login...",
      });

      setTimeout(() => navigate("/login"), 2000);
    } catch (err) {
      setMessage({
        type: "error",
        text: err.response?.data?.message || "Failed to reset password",
      });
    } finally {
      setLoading(false);
    }
  };

  const steps = [
    { number: 1, label: "Email" },
    { number: 2, label: "Verification" },
    { number: 3, label: "New Password" },
  ];

  const inputClass =
    "w-full px-4 py-3.5 rounded-xl border border-gray-200 bg-white text-gray-900 text-sm outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  const buttonClass =
    "w-full flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition shadow-sm shadow-blue-600/20 disabled:opacity-60 disabled:cursor-not-allowed";

  const currentIcon =
    step === 1 ? Mail : step === 2 ? ShieldCheck : LockKeyhole;

  const StepIcon = currentIcon;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-12 sm:px-6">

      <div className="w-full max-w-md">

        {/* Main card */}
        <div className="bg-white border border-gray-200 rounded-3xl shadow-sm overflow-hidden">

          {/* Top section */}
          <div className="px-6 sm:px-9 pt-9 pb-7 text-center">

            <div className="mx-auto w-16 h-16 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center">
              <StepIcon size={29} className="text-blue-600" />
            </div>

            <h1 className="mt-6 text-2xl sm:text-3xl font-bold text-gray-950 tracking-tight">
              {step === 1 && "Forgot Password?"}
              {step === 2 && "Verify Your Email"}
              {step === 3 && "Create New Password"}
            </h1>

            <p className="mt-2 text-sm text-gray-500 leading-relaxed max-w-sm mx-auto">
              {step === 1 &&
                "No worries! Enter your registered email address and we'll send you a verification code."}

              {step === 2 &&
                "Enter the 4-digit verification code sent to your email address."}

              {step === 3 &&
                "Choose a strong new password to secure your account."}
            </p>
          </div>

          {/* Progress indicator */}
          <div className="px-6 sm:px-9 pb-7">
            <div className="flex items-center justify-between">
              {steps.map((item, index) => (
                <div
                  key={item.number}
                  className="flex items-center flex-1 last:flex-none"
                >
                  <div className="flex flex-col items-center gap-2">
                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold transition ${
                        step >= item.number
                          ? "bg-blue-600 text-white"
                          : "bg-gray-100 text-gray-400"
                      }`}
                    >
                      {step > item.number ? (
                        <CheckCircle2 size={18} />
                      ) : (
                        item.number
                      )}
                    </div>

                    <span
                      className={`text-[11px] font-semibold whitespace-nowrap ${
                        step >= item.number
                          ? "text-blue-600"
                          : "text-gray-400"
                      }`}
                    >
                      {item.label}
                    </span>
                  </div>

                  {index < steps.length - 1 && (
                    <div
                      className={`h-0.5 flex-1 mx-2 mb-5 rounded-full ${
                        step > item.number
                          ? "bg-blue-600"
                          : "bg-gray-200"
                      }`}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-gray-100" />

          {/* Form section */}
          <div className="p-6 sm:p-9">

            {/* Feedback message */}
            {message.text && (
              <div
                className={`flex items-start gap-3 rounded-xl p-4 mb-6 border ${
                  message.type === "success"
                    ? "bg-green-50 border-green-100 text-green-800"
                    : "bg-red-50 border-red-100 text-red-700"
                }`}
              >
                {message.type === "success" ? (
                  <CheckCircle2 size={18} className="shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle size={18} className="shrink-0 mt-0.5" />
                )}

                <p className="text-sm leading-relaxed">
                  {message.text}
                </p>
              </div>
            )}

            {/* Step 1: Email */}
            {step === 1 && (
              <form onSubmit={handleSendOTP} className="space-y-5">

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Email Address
                  </label>

                  <div className="relative">
                    <Mail
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                    />

                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className={`${inputClass} pl-11`}
                      placeholder="Enter your registered email"
                    />
                  </div>

                  <p className="text-xs text-gray-400 mt-2">
                    Make sure you enter the email linked to your account.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className={buttonClass}
                >
                  {loading ? (
                    <>
                      <RefreshCw size={17} className="animate-spin" />
                      Sending OTP...
                    </>
                  ) : (
                    <>
                      Send Reset OTP
                      <ArrowRight size={17} />
                    </>
                  )}
                </button>
              </form>
            )}

            {/* Step 2: OTP */}
            {step === 2 && (
              <form onSubmit={handleVerifyOTP} className="space-y-5">

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Verification Code
                  </label>

                  <div className="relative">
                    <KeyRound
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                    />

                    <input
                      type="text"
                      required
                      maxLength={4}
                      inputMode="numeric"
                      pattern="[0-9]{4}"
                      value={otp}
                      onChange={(e) =>
                        setOtp(e.target.value.replace(/\D/g, "").slice(0, 4))
                      }
                      className={`${inputClass} pl-11 text-center text-xl font-bold tracking-[0.5em]`}
                      placeholder="0000"
                    />
                  </div>

                  <p className="text-xs text-gray-500 mt-2">
                    A 4-digit verification code was sent to{" "}
                    <span className="font-semibold text-gray-700">
                      {email}
                    </span>
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={loading || otp.length !== 4}
                  className={buttonClass}
                >
                  {loading ? (
                    <>
                      <RefreshCw size={17} className="animate-spin" />
                      Verifying...
                    </>
                  ) : (
                    <>
                      Verify OTP
                      <ArrowRight size={17} />
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setStep(1);
                    setOtp("");
                    setMessage({ type: "", text: "" });
                  }}
                  className="w-full flex items-center justify-center gap-2 text-sm font-semibold text-gray-500 hover:text-blue-600 transition py-2"
                >
                  <ArrowLeft size={16} />
                  Change Email Address
                </button>
              </form>
            )}

            {/* Step 3: New password */}
            {step === 3 && (
              <form onSubmit={handleResetPassword} className="space-y-5">

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    New Password
                  </label>

                  <div className="relative">
                    <LockKeyhole
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                    />

                    <input
                      type="password"
                      required
                      minLength={6}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className={`${inputClass} pl-11`}
                      placeholder="Enter new password"
                    />
                  </div>

                  <p className="text-xs text-gray-400 mt-2">
                    Use at least 6 characters.
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Confirm New Password
                  </label>

                  <div className="relative">
                    <ShieldCheck
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                    />

                    <input
                      type="password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className={`${inputClass} pl-11 ${
                        confirmPassword &&
                        newPassword !== confirmPassword
                          ? "border-red-300 focus:border-red-500 focus:ring-red-100"
                          : ""
                      }`}
                      placeholder="Confirm your new password"
                    />
                  </div>

                  {confirmPassword &&
                    newPassword !== confirmPassword && (
                      <p className="text-xs text-red-600 mt-2">
                        Passwords do not match.
                      </p>
                    )}
                </div>

                <button
                  type="submit"
                  disabled={
                    loading ||
                    newPassword.length < 6 ||
                    newPassword !== confirmPassword
                  }
                  className={buttonClass}
                >
                  {loading ? (
                    <>
                      <RefreshCw size={17} className="animate-spin" />
                      Resetting Password...
                    </>
                  ) : (
                    <>
                      <LockKeyhole size={17} />
                      Reset Password
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Bottom information */}
        <div className="mt-6 text-center space-y-3">
          <Link
            to="/login"
            className="inline-flex items-center gap-2 text-sm font-semibold text-gray-600 hover:text-blue-600 transition"
          >
            <ArrowLeft size={16} />
            Back to Login
          </Link>

          <div className="flex items-center justify-center gap-2 text-xs text-gray-400">
            <ShieldCheck size={14} />
            Your account security matters to us.
          </div>
        </div>
      </div>
    </div>
  );
}

export default ForgotPassword;
