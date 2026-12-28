
import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { Link } from "react-router-dom";

const paymentStyles = {
  completed: "bg-emerald-50 text-emerald-700 border-emerald-200",
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  failed: "bg-red-50 text-red-700 border-red-200",
};

const deliveryStyles = {
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  processing: "bg-blue-50 text-blue-700 border-blue-200",
  delivered: "bg-emerald-50 text-emerald-700 border-emerald-200",
  cancelled: "bg-gray-100 text-gray-600 border-gray-200",
};

const formatCurrency = (value) =>
  `रू ${Number(value || 0).toLocaleString("en-IN")}`;

const formatDate = (value) => {
  if (!value) return "Date unavailable";

  return new Date(value).toLocaleDateString("en-IN", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

function StatusBadge({ value, styles }) {
  const status = value || "unknown";

  return (
    <span
      className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold capitalize ${
        styles[status] || "border-gray-200 bg-gray-50 text-gray-600"
      }`}
    >
      {status}
    </span>
  );
}

function SectionHeading({ title, description }) {
  return (
    <div className="mb-6">
      <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
      <p className="mt-1 text-sm text-gray-500">{description}</p>
    </div>
  );
}

function ProfileInput({
  label,
  value,
  onChange,
  type = "text",
  placeholder,
  disabled = false,
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-gray-700">
        {label}
      </label>
      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-50"
      />
    </div>
  );
}

export default function Profile() {
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);

  const [profileForm, setProfileForm] = useState({
    name: "",
    email: "",
    contactNumber: "",
    deliveryAddress: "",
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [activeTab, setActiveTab] = useState("profile");
  const [expandedOrder, setExpandedOrder] = useState(null);

  const fetchProfile = useCallback(async () => {
    try {
      const [userResponse, orderResponse] = await Promise.all([
        axios.get("/auth/me"),
        axios.get("/orders/my-orders"),
      ]);

      const currentUser = userResponse.data.user;

      setUser(currentUser);
      setProfileForm({
        name: currentUser.name || "",
        email: currentUser.email || "",
        contactNumber: currentUser.contactNumber || "",
        deliveryAddress: currentUser.deliveryAddress || "",
      });

      setOrders(orderResponse.data.orders || []);
    } catch (error) {
      console.error("Profile loading error:", error);

      toast.error(
        error.response?.data?.message || "Unable to load your profile."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const handleProfileChange = (event) => {
    const { name, value } = event.target;

    setProfileForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleProfileSubmit = async (event) => {
    event.preventDefault();

    if (!profileForm.name.trim()) {
      return toast.error("Full name is required.");
    }

    setSavingProfile(true);

    try {
      const response = await axios.put("/auth/profile", {
        name: profileForm.name,
        contactNumber: profileForm.contactNumber,
        deliveryAddress: profileForm.deliveryAddress,
      });

      const updatedUser = response.data.user;

      setUser(updatedUser);

      setProfileForm({
        name: updatedUser.name || "",
        email: updatedUser.email || "",
        contactNumber: updatedUser.contactNumber || "",
        deliveryAddress: updatedUser.deliveryAddress || "",
      });

      toast.success(
        response.data.message || "Profile updated successfully."
      );
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to update your profile."
      );
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = (event) => {
    const { name, value } = event.target;

    setPasswordForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handlePasswordSubmit = async (event) => {
    event.preventDefault();

    const { currentPassword, newPassword, confirmPassword } = passwordForm;

    if (!currentPassword || !newPassword || !confirmPassword) {
      return toast.error("Please fill in all password fields.");
    }

    if (newPassword.length < 6) {
      return toast.error("New password must be at least 6 characters.");
    }

    if (newPassword !== confirmPassword) {
      return toast.error("New passwords do not match.");
    }

    setChangingPassword(true);

    try {
      const response = await axios.put("/auth/change-password", {
        currentPassword,
        newPassword,
      });

      toast.success(
        response.data.message || "Password changed successfully."
      );

      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to change password."
      );
    } finally {
      setChangingPassword(false);
    }
  };

  const totalSpent = orders
    .filter((order) => order.status === "completed")
    .reduce((total, order) => total + Number(order.totalAmount || 0), 0);

  const deliveredOrders = orders.filter(
    (order) => order.orderStatus === "delivered"
  ).length;

  const processingOrders = orders.filter(
    (order) => order.orderStatus === "processing"
  ).length;

  const tabs = [
    { id: "profile", label: "Personal Information" },
    { id: "password", label: "Change Password" },
    { id: "orders", label: "My Orders" },
  ];

  if (loading) {
    return (
      <div className="flex min-h-[65vh] items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-blue-600" />
          <p className="mt-4 text-sm font-medium text-gray-500">
            Loading your profile...
          </p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-[65vh] items-center justify-center bg-gray-50 px-4">
        <div className="w-full max-w-md rounded-xl border border-gray-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 text-2xl">
            👤
          </div>
          <h2 className="text-xl font-semibold text-gray-900">
            Unable to load profile
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            Please log in again to access your account.
          </p>
          <Link
            to="/login"
            className="mt-6 inline-flex rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 sm:py-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Page heading */}
        <div className="mb-8">
          <p className="text-sm font-medium text-blue-600">My Account</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
            Account Overview
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Manage your personal information, security and purchases.
          </p>
        </div>

        {/* Account header */}
        <div className="mb-6 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-blue-50 text-xl font-bold uppercase text-blue-700">
                {user.name?.charAt(0) || "U"}
              </div>

              <div className="min-w-0">
                <h2 className="truncate text-lg font-semibold text-gray-900">
                  {user.name}
                </h2>
                <p className="truncate text-sm text-gray-500">{user.email}</p>
                <span className="mt-2 inline-flex rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold capitalize text-blue-700">
                  {user.role || "Customer"} Account
                </span>
              </div>
            </div>

            <Link
              to="/orders"
              className="inline-flex items-center justify-center rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
            >
              View All Orders →
            </Link>
          </div>
        </div>

        {/* Statistics */}
        <div className="mb-7 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-medium text-gray-500">Total Orders</p>
            <p className="mt-2 text-2xl font-bold text-gray-900">
              {orders.length}
            </p>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-medium text-gray-500">Processing</p>
            <p className="mt-2 text-2xl font-bold text-blue-600">
              {processingOrders}
            </p>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-medium text-gray-500">Delivered</p>
            <p className="mt-2 text-2xl font-bold text-emerald-600">
              {deliveredOrders}
            </p>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-medium text-gray-500">Total Spent</p>
            <p className="mt-2 break-words text-xl font-bold text-gray-900">
              {formatCurrency(totalSpent)}
            </p>
          </div>
        </div>

        {/* Main layout */}
        <div className="grid items-start gap-6 lg:grid-cols-[230px_minmax(0,1fr)]">
          {/* Sidebar */}
          <aside className="rounded-xl border border-gray-200 bg-white p-3 shadow-sm">
            <p className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-gray-400">
              Account Settings
            </p>

            <nav className="space-y-1">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full rounded-lg px-3 py-3 text-left text-sm font-medium transition ${
                    activeTab === tab.id
                      ? "bg-blue-50 text-blue-700"
                      : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </nav>

            <div className="mt-4 border-t border-gray-100 pt-3">
              <Link
                to="/orders"
                className="block rounded-lg px-3 py-3 text-sm font-medium text-gray-600 transition hover:bg-gray-50 hover:text-gray-900"
              >
                Order Tracking
              </Link>
            </div>
          </aside>

          {/* Content */}
          <main className="min-w-0 rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
            {activeTab === "profile" && (
              <section>
                <SectionHeading
                  title="Personal Information"
                  description="Manage your personal details and saved delivery address."
                />

                <form onSubmit={handleProfileSubmit} className="space-y-5">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <ProfileInput
                      label="Full Name"
                      value={profileForm.name}
                      onChange={(event) =>
                        setProfileForm((previous) => ({
                          ...previous,
                          name: event.target.value,
                        }))
                      }
                      placeholder="Enter your full name"
                    />

                    <ProfileInput
                      label="Email Address"
                      type="email"
                      value={profileForm.email}
                      disabled
                    />

                    <ProfileInput
                      label="Contact Number"
                      type="tel"
                      value={profileForm.contactNumber}
                      onChange={(event) =>
                        setProfileForm((previous) => ({
                          ...previous,
                          contactNumber: event.target.value,
                        }))
                      }
                      placeholder="Enter your contact number"
                    />

                    <ProfileInput
                      label="Account Type"
                      value={user.role || "Customer"}
                      disabled
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                      Delivery Address
                    </label>

                    <textarea
                      value={profileForm.deliveryAddress}
                      onChange={(event) =>
                        setProfileForm((previous) => ({
                          ...previous,
                          deliveryAddress: event.target.value,
                        }))
                      }
                      placeholder="Enter your delivery address"
                      rows={3}
                      className="w-full resize-y rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />

                    <p className="mt-2 text-xs text-gray-500">
                      Save your preferred delivery address to make future
                      checkouts faster. You can also change it when placing
                      an order.
                    </p>
                  </div>

                  <div className="border-t border-gray-100 pt-5">
                    <button
                      type="submit"
                      disabled={savingProfile}
                      className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {savingProfile ? "Saving Changes..." : "Save Changes"}
                    </button>
                  </div>
                </form>
              </section>
            )}

            {activeTab === "password" && (
              <section>
                <SectionHeading
                  title="Change Password"
                  description="Choose a strong password to keep your account secure."
                />

                <form
                  onSubmit={handlePasswordSubmit}
                  className="max-w-xl space-y-5"
                >
                  <ProfileInput
                    label="Current Password"
                    type="password"
                    value={passwordForm.currentPassword}
                    onChange={(event) =>
                      setPasswordForm((previous) => ({
                        ...previous,
                        currentPassword: event.target.value,
                      }))
                    }
                    placeholder="Enter current password"
                  />

                  <ProfileInput
                    label="New Password"
                    type="password"
                    value={passwordForm.newPassword}
                    onChange={(event) =>
                      setPasswordForm((previous) => ({
                        ...previous,
                        newPassword: event.target.value,
                      }))
                    }
                    placeholder="Enter new password"
                  />

                  <ProfileInput
                    label="Confirm New Password"
                    type="password"
                    value={passwordForm.confirmPassword}
                    onChange={(event) =>
                      setPasswordForm((previous) => ({
                        ...previous,
                        confirmPassword: event.target.value,
                      }))
                    }
                    placeholder="Confirm new password"
                  />

                  <div className="rounded-lg border border-blue-100 bg-blue-50 p-4">
                    <p className="text-sm font-semibold text-blue-800">
                      Password requirements
                    </p>
                    <p className="mt-1 text-xs text-blue-700">
                      Your new password must contain at least 6 characters.
                    </p>
                  </div>

                  <button
                    type="submit"
                    disabled={changingPassword}
                    className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {changingPassword
                      ? "Updating Password..."
                      : "Update Password"}
                  </button>
                </form>
              </section>
            )}

            {activeTab === "orders" && (
              <section>
                <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <SectionHeading
                    title="Recent Orders"
                    description="Check your purchases and their current status."
                  />

                  <Link
                    to="/orders"
                    className="text-sm font-semibold text-blue-600 hover:text-blue-700"
                  >
                    View All →
                  </Link>
                </div>

                {orders.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-gray-200 bg-gray-50 px-5 py-12 text-center">
                    <div className="text-4xl">📦</div>
                    <h3 className="mt-4 font-semibold text-gray-900">
                      No orders yet
                    </h3>
                    <p className="mt-2 text-sm text-gray-500">
                      Your purchases will appear here after you place an order.
                    </p>
                    <Link
                      to="/products"
                      className="mt-5 inline-flex rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
                    >
                      Start Shopping
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {orders.slice(0, 5).map((order) => {
                      const isExpanded = expandedOrder === order._id;

                      return (
                        <div
                          key={order._id}
                          className="overflow-hidden rounded-xl border border-gray-200"
                        >
                          <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                            <div className="min-w-0">
                              <p className="text-xs text-gray-500">
                                Order ID
                              </p>
                              <p className="mt-1 break-all text-sm font-semibold text-gray-900">
                                {order.purchaseOrderId || order._id}
                              </p>
                              <p className="mt-1 text-xs text-gray-500">
                                {formatDate(order.createdAt)}
                              </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                              <StatusBadge
                                value={order.status}
                                styles={paymentStyles}
                              />
                              <StatusBadge
                                value={order.orderStatus || "pending"}
                                styles={deliveryStyles}
                              />
                            </div>
                          </div>

                          <div className="flex items-center justify-between border-t border-gray-100 bg-gray-50 px-4 py-3">
                            <div>
                              <p className="text-xs text-gray-500">
                                Order Total
                              </p>
                              <p className="mt-1 text-base font-bold text-gray-900">
                                {formatCurrency(order.totalAmount)}
                              </p>
                            </div>

                            <button
                              type="button"
                              onClick={() =>
                                setExpandedOrder(isExpanded ? null : order._id)
                              }
                              className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-700 transition hover:bg-gray-100"
                            >
                              {isExpanded ? "Hide Items" : "View Items"}
                            </button>
                          </div>

                          {isExpanded && (
                            <div className="space-y-3 border-t border-gray-100 p-4">
                              {(order.items || []).map((item, index) => (
                                <div
                                  key={item._id || index}
                                  className="flex items-center gap-3"
                                >
                                  <img
                                    src={
                                      item.image ||
                                      "https://placehold.co/80x80/fafafa/cccccc?text=No+Image"
                                    }
                                    alt={item.name || "Product"}
                                    className="h-14 w-14 rounded-lg border border-gray-100 bg-gray-50 object-cover"
                                  />

                                  <div className="min-w-0 flex-1">
                                    <p className="truncate text-sm font-medium text-gray-900">
                                      {item.name}
                                    </p>
                                    <p className="mt-1 text-xs text-gray-500">
                                      Qty: {item.quantity} ×{" "}
                                      {formatCurrency(item.price)}
                                    </p>
                                  </div>

                                  <p className="whitespace-nowrap text-sm font-semibold text-gray-900">
                                    {formatCurrency(
                                      item.totalPrice ??
                                        Number(item.price || 0) *
                                          Number(item.quantity || 0)
                                    )}
                                  </p>
                                </div>
                              ))}

                              <div className="border-t border-gray-100 pt-3 text-xs text-gray-500">
                                Payment method:{" "}
                                <span className="font-medium capitalize text-gray-800">
                                  {order.paymentMethod || "Not available"}
                                </span>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
