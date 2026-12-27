
import { useState, useEffect } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import {
  UserRound,
  Mail,
  ShieldCheck,
  LockKeyhole,
  CalendarDays,
  Pencil,
  Save,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  ChevronRight,
} from "lucide-react";

export default function Profile() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("profile");

  const [profileForm, setProfileForm] = useState({
    name: "",
    email: "",
  });
  const [profileLoading, setProfileLoading] = useState(false);

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [passwordLoading, setPasswordLoading] = useState(false);

  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  useEffect(() => {
    fetchUserProfile();
  }, []);

  const fetchUserProfile = async () => {
    try {
      setLoading(true);

      const res = await axios.get("/auth/me", {
        withCredentials: true,
      });

      const userData = res.data.user || res.data;

      setUser(userData);
      setProfileForm({
        name: userData.name || "",
        email: userData.email || "",
      });
    } catch (err) {
      toast.error("Failed to load profile");
    } finally {
      setLoading(false);
    }
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();

    if (!profileForm.name.trim() || !profileForm.email.trim()) {
      toast.error("Name and email are required");
      return;
    }

    try {
      setProfileLoading(true);

      const res = await axios.put(
        "/auth/profile",
        {
          name: profileForm.name.trim(),
          email: profileForm.email.trim(),
        },
        { withCredentials: true }
      );

      const updatedUser = res.data.user || {
        ...user,
        name: profileForm.name.trim(),
        email: profileForm.email.trim(),
      };

      setUser(updatedUser);

      setProfileForm({
        name: updatedUser.name || "",
        email: updatedUser.email || "",
      });

      toast.success("Profile updated successfully!");
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Failed to update profile"
      );
    } finally {
      setProfileLoading(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();

    if (
      !passwordForm.currentPassword ||
      !passwordForm.newPassword ||
      !passwordForm.confirmPassword
    ) {
      toast.error("All password fields are required");
      return;
    }

    if (passwordForm.newPassword.length < 6) {
      toast.error("New password must be at least 6 characters");
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error("New passwords do not match");
      return;
    }

    if (passwordForm.currentPassword === passwordForm.newPassword) {
      toast.error("New password must be different from current password");
      return;
    }

    try {
      setPasswordLoading(true);

      await axios.put(
        "/auth/change-password",
        {
          currentPassword: passwordForm.currentPassword,
          newPassword: passwordForm.newPassword,
        },
        { withCredentials: true }
      );

      toast.success("Password changed successfully!");

      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      setShowPasswords({
        current: false,
        new: false,
        confirm: false,
      });
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Failed to change password"
      );
    } finally {
      setPasswordLoading(false);
    }
  };

  const togglePassword = (field) => {
    setShowPasswords((prev) => ({
      ...prev,
      [field]: !prev[field],
    }));
  };

  const getInitials = (name) => {
    return (
      name
        ?.trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part.charAt(0).toUpperCase())
        .join("") || "U"
    );
  };

  const memberSince = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
      })
    : "N/A";

  const passwordsMatch =
    !passwordForm.confirmPassword ||
    passwordForm.newPassword === passwordForm.confirmPassword;

  const inputClass =
    "w-full px-4 py-3 border border-gray-200 rounded-xl text-sm text-gray-800 bg-white outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition";

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <div className="w-10 h-10 border-[3px] border-gray-200 border-t-blue-600 rounded-full animate-spin" />
        <p className="text-sm text-gray-500">
          Loading your account...
        </p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-3xl mx-auto bg-white border border-gray-200 rounded-2xl p-8 text-center">
        <AlertCircle className="w-10 h-10 text-gray-400 mx-auto mb-3" />

        <h2 className="text-lg font-semibold text-gray-900">
          Unable to load profile
        </h2>

        <p className="text-sm text-gray-500 mt-1 mb-5">
          Please try loading your account information again.
        </p>

        <button
          onClick={fetchUserProfile}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition"
        >
          <RefreshCw size={16} />
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-10">

      {/* Page heading */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-600 mb-1">
            MY ACCOUNT
          </p>

          <h1 className="text-2xl sm:text-3xl font-bold text-gray-950 tracking-tight">
            Account Settings
          </h1>

          <p className="text-sm text-gray-500 mt-1">
            Manage your personal information and account security.
          </p>
        </div>

        <button
          onClick={fetchUserProfile}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:border-blue-300 hover:text-blue-600 hover:bg-blue-50 transition"
        >
          <RefreshCw size={15} />
          Refresh
        </button>
      </div>

      {/* Account overview */}
      <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="px-5 sm:px-8 py-6">

          <div className="flex flex-col sm:flex-row sm:items-center gap-4">

            {/* Updated profile avatar */}
            <div className="w-20 h-20 shrink-0 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center text-2xl font-bold border border-blue-100">
              {getInitials(user.name)}
            </div>

            <div className="flex-1 min-w-0">
              <h2 className="text-xl font-bold text-gray-950 truncate">
                {user.name}
              </h2>

              <p className="text-sm text-gray-500 truncate mt-1">
                {user.email}
              </p>

              <span
                className={`inline-flex items-center gap-1.5 mt-2 px-3 py-1 rounded-full text-xs font-semibold border ${
                  user.role === "admin"
                    ? "bg-blue-50 text-blue-700 border-blue-100"
                    : "bg-gray-100 text-gray-700 border-gray-200"
                }`}
              >
                <ShieldCheck size={14} />
                {user.role === "admin"
                  ? "Administrator"
                  : "Customer Account"}
              </span>
            </div>
          </div>

          {/* Account details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-6">

            <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl border border-gray-100">
              <div className="w-10 h-10 rounded-lg bg-white border border-gray-200 flex items-center justify-center">
                <CalendarDays size={18} className="text-blue-600" />
              </div>

              <div>
                <p className="text-xs text-gray-500">
                  Member since
                </p>

                <p className="text-sm font-semibold text-gray-900">
                  {memberSince}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl border border-gray-100">
              <div className="w-10 h-10 rounded-lg bg-white border border-gray-200 flex items-center justify-center">
                <ShieldCheck size={18} className="text-blue-600" />
              </div>

              <div>
                <p className="text-xs text-gray-500">
                  Account status
                </p>

                <p className="text-sm font-semibold text-gray-900 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-green-500" />
                  Active
                </p>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* Settings layout */}
      <div className="grid grid-cols-1 md:grid-cols-[230px_1fr] gap-5 items-start">

        {/* Navigation */}
        <div className="bg-white border border-gray-200 rounded-2xl p-2 shadow-sm">
          <p className="px-3 pt-3 pb-2 text-[11px] font-bold uppercase tracking-wider text-gray-400">
            Account preferences
          </p>

          <button
            onClick={() => setActiveTab("profile")}
            className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-semibold transition ${
              activeTab === "profile"
                ? "bg-blue-600 text-white shadow-sm"
                : "text-gray-600 hover:bg-blue-50 hover:text-blue-600"
            }`}
          >
            <UserRound size={18} />
            Personal Information

            {activeTab === "profile" && (
              <ChevronRight size={16} className="ml-auto" />
            )}
          </button>

          <button
            onClick={() => setActiveTab("password")}
            className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-semibold transition ${
              activeTab === "password"
                ? "bg-blue-600 text-white shadow-sm"
                : "text-gray-600 hover:bg-blue-50 hover:text-blue-600"
            }`}
          >
            <LockKeyhole size={18} />
            Password & Security

            {activeTab === "password" && (
              <ChevronRight size={16} className="ml-auto" />
            )}
          </button>
        </div>

        {/* Main content */}
        <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">

          {activeTab === "profile" ? (
            <>
              <div className="p-5 sm:p-6 border-b border-gray-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
                    <Pencil size={18} className="text-blue-600" />
                  </div>

                  <div>
                    <h3 className="font-bold text-gray-950">
                      Personal Information
                    </h3>

                    <p className="text-xs text-gray-500 mt-0.5">
                      Update your name and email address.
                    </p>
                  </div>
                </div>
              </div>

              <form
                onSubmit={handleProfileUpdate}
                className="p-5 sm:p-6 space-y-5"
              >
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Full Name
                  </label>

                  <div className="relative">
                    <UserRound
                      size={17}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                    />

                    <input
                      type="text"
                      value={profileForm.name}
                      onChange={(e) =>
                        setProfileForm({
                          ...profileForm,
                          name: e.target.value,
                        })
                      }
                      className={`${inputClass} pl-10`}
                      placeholder="Enter your full name"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Email Address
                  </label>

                  <div className="relative">
                    <Mail
                      size={17}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                    />

                    <input
                      type="email"
                      value={profileForm.email}
                      onChange={(e) =>
                        setProfileForm({
                          ...profileForm,
                          email: e.target.value,
                        })
                      }
                      className={`${inputClass} pl-10`}
                      placeholder="Enter your email address"
                      required
                    />
                  </div>
                </div>

                <div className="flex items-start gap-3 p-4 bg-gray-50 border border-gray-100 rounded-xl">
                  <ShieldCheck
                    size={18}
                    className="text-blue-600 shrink-0 mt-0.5"
                  />

                  <div>
                    <p className="text-sm font-semibold text-gray-800">
                      Account role protection
                    </p>

                    <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                      Your account role cannot be changed from this page.
                      Contact an administrator if you need assistance.
                    </p>
                  </div>
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="submit"
                    disabled={profileLoading}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-semibold transition shadow-sm shadow-blue-600/20"
                  >
                    {profileLoading ? (
                      <>
                        <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save size={16} />
                        Save Changes
                      </>
                    )}
                  </button>
                </div>
              </form>
            </>
          ) : (
            <>
              <div className="p-5 sm:p-6 border-b border-gray-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
                    <LockKeyhole size={18} className="text-blue-600" />
                  </div>

                  <div>
                    <h3 className="font-bold text-gray-950">
                      Password & Security
                    </h3>

                    <p className="text-xs text-gray-500 mt-0.5">
                      Keep your account secure.
                    </p>
                  </div>
                </div>
              </div>

              <form
                onSubmit={handlePasswordChange}
                className="p-5 sm:p-6 space-y-5"
              >
                {[
                  {
                    key: "currentPassword",
                    label: "Current Password",
                    placeholder: "Enter your current password",
                    visibleKey: "current",
                  },
                  {
                    key: "newPassword",
                    label: "New Password",
                    placeholder: "At least 6 characters",
                    visibleKey: "new",
                  },
                  {
                    key: "confirmPassword",
                    label: "Confirm New Password",
                    placeholder: "Re-enter your new password",
                    visibleKey: "confirm",
                  },
                ].map((field) => (
                  <div key={field.key}>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      {field.label}
                    </label>

                    <div className="relative">
                      <LockKeyhole
                        size={17}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                      />

                      <input
                        type={
                          showPasswords[field.visibleKey]
                            ? "text"
                            : "password"
                        }
                        value={passwordForm[field.key]}
                        onChange={(e) =>
                          setPasswordForm({
                            ...passwordForm,
                            [field.key]: e.target.value,
                          })
                        }
                        className={`${inputClass} pl-10 pr-12 ${
                          field.key === "confirmPassword" && !passwordsMatch
                            ? "border-red-300 focus:border-red-500"
                            : ""
                        }`}
                        placeholder={field.placeholder}
                        required
                      />

                      <button
                        type="button"
                        onClick={() => togglePassword(field.visibleKey)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-blue-600 transition"
                        aria-label={
                          showPasswords[field.visibleKey]
                            ? "Hide password"
                            : "Show password"
                        }
                      >
                        {showPasswords[field.visibleKey] ? (
                          <EyeOff size={17} />
                        ) : (
                          <Eye size={17} />
                        )}
                      </button>
                    </div>

                    {field.key === "confirmPassword" &&
                      !passwordsMatch && (
                        <p className="text-xs text-red-600 mt-2">
                          Passwords do not match.
                        </p>
                      )}
                  </div>
                ))}

                <div className="flex items-start gap-3 p-4 bg-gray-50 border border-gray-100 rounded-xl">
                  <AlertCircle
                    size={18}
                    className="text-blue-600 shrink-0 mt-0.5"
                  />

                  <div>
                    <p className="text-sm font-semibold text-gray-800">
                      Password security
                    </p>

                    <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                      Use a strong password that you do not use on other
                      websites. You may need to log in again if your server
                      invalidates existing sessions.
                    </p>
                  </div>
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="submit"
                    disabled={passwordLoading || !passwordsMatch}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-semibold transition shadow-sm shadow-blue-600/20"
                  >
                    {passwordLoading ? (
                      <>
                        <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                        Updating...
                      </>
                    ) : (
                      <>
                        <LockKeyhole size={16} />
                        Update Password
                      </>
                    )}
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center gap-2 text-xs text-gray-400 px-1">
        <CheckCircle2 size={15} className="text-green-600" />
        Your account information is managed securely.
      </div>
    </div>
  );
}
