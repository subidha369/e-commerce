// Settings.jsx
import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function Settings() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  
  // Password change state
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  
  // Profile update state
  const [profileData, setProfileData] = useState({
    name: "",
    email: "",
  });
  const [updatingProfile, setUpdatingProfile] = useState(false);
  
  // Role management state
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState("");
  const [newRole, setNewRole] = useState("");
  const [roleLoading, setRoleLoading] = useState(false);

  useEffect(() => {
    fetchCurrentUser();
    fetchAllUsers();
  }, []);

  const fetchCurrentUser = async () => {
    try {
      const res = await axios.get("/auth/me", { withCredentials: true });
      const userData = res.data.user;
      setUser(userData);
      setProfileData({
        name: userData.name || "",
        email: userData.email || "",
      });
    } catch (err) {
      console.error("Failed to fetch user:", err);
      setMessage({ type: "error", text: "Failed to load user data" });
    } finally {
      setLoading(false);
    }
  };

  const fetchAllUsers = async () => {
    try {
      // Using your existing getAllUsers endpoint
      const res = await axios.get("/auth/users", { withCredentials: true });
      setUsers(res.data);
    } catch (err) {
      console.error("Failed to fetch users:", err);
      // Don't show error to user, just log it
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    
    // Validation
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setMessage({ type: "error", text: "New passwords do not match" });
      return;
    }
    
    if (passwordData.newPassword.length < 6) {
      setMessage({ type: "error", text: "Password must be at least 6 characters" });
      return;
    }

    setUpdating(true);
    setMessage({ type: "", text: "" });

    try {
      await axios.post(
        "/auth/change-password",
        {
          currentPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword,
        },
        { withCredentials: true }
      );
      
      setMessage({ type: "success", text: "Password changed successfully!" });
      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (err) {
      setMessage({
        type: "error",
        text: err.response?.data?.message || "Failed to change password",
      });
    } finally {
      setUpdating(false);
    }
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    
    if (!profileData.name || !profileData.email) {
      setMessage({ type: "error", text: "Name and email are required" });
      return;
    }

    setUpdatingProfile(true);
    setMessage({ type: "", text: "" });

    try {
      const res = await axios.put(
        "/auth/update-profile",
        {
          name: profileData.name,
          email: profileData.email,
        },
        { withCredentials: true }
      );
      
      setUser(res.data.user);
      setMessage({ type: "success", text: "Profile updated successfully!" });
      
      // Refresh user list if email changed
      fetchAllUsers();
    } catch (err) {
      setMessage({
        type: "error",
        text: err.response?.data?.message || "Failed to update profile",
      });
    } finally {
      setUpdatingProfile(false);
    }
  };

  const handleRoleChange = async (e) => {
    e.preventDefault();
    
    if (!selectedUser || !newRole) {
      setMessage({ type: "error", text: "Please select a user and role" });
      return;
    }

    // Prevent changing own role
    const targetUser = users.find(u => u._id === selectedUser);
    if (targetUser && targetUser.email === user?.email) {
      setMessage({ type: "error", text: "You cannot change your own role!" });
      return;
    }

    setRoleLoading(true);
    setMessage({ type: "", text: "" });

    try {
      await axios.put(
        `/auth/users/${selectedUser}/role`,
        { role: newRole },
        { withCredentials: true }
      );
      
      setMessage({ type: "success", text: "User role updated successfully!" });
      setSelectedUser("");
      setNewRole("");
      fetchAllUsers(); // Refresh user list
    } catch (err) {
      setMessage({
        type: "error",
        text: err.response?.data?.message || "Failed to update role",
      });
    } finally {
      setRoleLoading(false);
    }
  };

  const handleForgotPassword = () => {
    // Show a modal or navigate to forgot password page
    // You can implement this based on your OTP flow
    setMessage({ 
      type: "info", 
      text: "Please contact admin to reset your password, or use the 'Forgot Password' link on login page." 
    });
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-14 w-14 border-4 border-red-200 border-t-red-600 mx-auto mb-4"></div>
          <p className="text-gray-500 font-medium">Loading settings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-500 mt-1">Manage your account preferences</p>
      </div>

      {/* Message Display */}
      {message.text && (
        <div className={`rounded-2xl p-4 flex items-center gap-3 ${
          message.type === "success" 
            ? "bg-green-50 border border-green-200 text-green-800" 
            : message.type === "error"
            ? "bg-red-50 border border-red-200 text-red-800"
            : "bg-blue-50 border border-blue-200 text-blue-800"
        }`}>
          <span className="text-2xl">
            {message.type === "success" ? "✅" : message.type === "error" ? "❌" : "ℹ️"}
          </span>
          <p className="font-medium flex-1">{message.text}</p>
          <button 
            onClick={() => setMessage({ type: "", text: "" })}
            className="text-gray-400 hover:text-gray-600"
          >
            ✕
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Profile Update Section */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-blue-100 rounded-xl">
              <span className="text-2xl">👤</span>
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">Profile Information</h2>
              <p className="text-sm text-gray-500">Update your name and email</p>
            </div>
          </div>

          <form onSubmit={handleProfileUpdate} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Full Name
              </label>
              <input
                type="text"
                value={profileData.name}
                onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition"
                required
                placeholder="Enter your name"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email Address
              </label>
              <input
                type="email"
                value={profileData.email}
                onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition"
                required
                placeholder="Enter your email"
              />
              <p className="text-xs text-gray-500 mt-1">
                Changing email will affect your login credentials
              </p>
            </div>

            <div className="flex items-center justify-between pt-2">
              <span className="text-sm text-gray-600">
                Role: <span className="font-semibold text-red-600">{user?.role}</span>
              </span>
              <button
                type="submit"
                disabled={updatingProfile}
                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-6 rounded-xl transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {updatingProfile ? "Updating..." : "Update Profile"}
              </button>
            </div>
          </form>
        </div>

        {/* Password Change Section */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-red-100 rounded-xl">
              <span className="text-2xl">🔒</span>
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">Change Password</h2>
              <p className="text-sm text-gray-500">Update your password regularly</p>
            </div>
          </div>

          <form onSubmit={handlePasswordChange} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Current Password
              </label>
              <input
                type="password"
                value={passwordData.currentPassword}
                onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition"
                required
                placeholder="Enter current password"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                New Password
              </label>
              <input
                type="password"
                value={passwordData.newPassword}
                onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition"
                required
                placeholder="Enter new password (min. 6 characters)"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Confirm New Password
              </label>
              <input
                type="password"
                value={passwordData.confirmPassword}
                onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition"
                required
                placeholder="Confirm new password"
              />
            </div>

            <button
              type="submit"
              disabled={updating}
              className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-2.5 px-4 rounded-xl transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {updating ? "Changing..." : "Change Password"}
            </button>

            <div className="text-center">
              <button
                type="button"
                onClick={handleForgotPassword}
                className="text-sm text-red-600 hover:text-red-700 font-medium"
              >
                Forgot Password?
              </button>
            </div>
          </form>
        </div>

        {/* Role Management Section - Only visible to admins */}
        {user?.role === "admin" && (
          <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-purple-100 rounded-xl">
                <span className="text-2xl">👥</span>
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900">Role Management</h2>
                <p className="text-sm text-gray-500">Change user roles (Admin/User)</p>
              </div>
            </div>

            {/* Current User Info */}
            <div className="mb-6 p-4 bg-amber-50 rounded-xl border border-amber-200">
              <p className="text-xs text-amber-700 mb-1">⚠️ Security Notice</p>
              <p className="text-sm text-amber-800">
                Your role ({user?.role}) cannot be changed by others. Only you have access to this panel.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Role Change Form */}
              <div>
                <form onSubmit={handleRoleChange} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Select User
                    </label>
                    <select
                      value={selectedUser}
                      onChange={(e) => {
                        setSelectedUser(e.target.value);
                        const user = users.find(u => u._id === e.target.value);
                        if (user) setNewRole(user.role);
                      }}
                      className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition"
                      required
                    >
                      <option value="">Choose a user</option>
                      {users
                        .filter(u => u.email !== user?.email) // Exclude current user
                        .map((u) => (
                          <option key={u._id} value={u._id}>
                            {u.name} ({u.email}) - Current: {u.role}
                          </option>
                        ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      New Role
                    </label>
                    <select
                      value={newRole}
                      onChange={(e) => setNewRole(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition"
                      required
                    >
                      <option value="">Select role</option>
                      <option value="admin">Admin</option>
                      <option value="user">User</option>
                    </select>
                  </div>

                  <button
                    type="submit"
                    disabled={roleLoading || !selectedUser}
                    className="w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-2.5 px-4 rounded-xl transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {roleLoading ? "Updating..." : "Change User Role"}
                  </button>
                </form>
              </div>

              {/* Users List */}
              <div>
                <h3 className="font-semibold text-gray-900 mb-3">All Users</h3>
                <div className="space-y-2 max-h-96 overflow-y-auto pr-2">
                  {users.map((u) => (
                    <div key={u._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-900 text-sm truncate">{u.name}</p>
                        <p className="text-xs text-gray-500 truncate">{u.email}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                          u.role === "admin" 
                            ? "bg-red-100 text-red-700" 
                            : "bg-gray-100 text-gray-700"
                        }`}>
                          {u.role}
                        </span>
                        {u.email === user?.email && (
                          <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">
                            You
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                  {users.length === 0 && (
                    <p className="text-center text-gray-500 py-4">No users found</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Settings;