
import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import {
  Users,
  ShieldCheck,
  UserCog,
  RefreshCw,
  Search,
  AlertCircle,
  CheckCircle,
  Settings as SettingsIcon,
  UserRound,
  LockKeyhole,
  ArrowRight,
  Shield,
} from "lucide-react";

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-red-500 focus:ring-2 focus:ring-red-100";

function SectionHeader({ icon: Icon, title, description }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gray-100 text-gray-700">
        <Icon size={21} />
      </div>
      <div>
        <h2 className="font-bold text-gray-900">{title}</h2>
        <p className="mt-1 text-xs text-gray-500">{description}</p>
      </div>
    </div>
  );
}

function Settings() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(false);

  const [selectedUser, setSelectedUser] = useState("");
  const [newRole, setNewRole] = useState("");
  const [roleLoading, setRoleLoading] = useState(false);
  const [userSearch, setUserSearch] = useState("");

  const isAdmin = user?.role === "admin";

  const fetchAllUsers = useCallback(async () => {
    try {
      setUsersLoading(true);

      const res = await axios.get("/auth/users", {
        withCredentials: true,
      });

      setUsers(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("Failed to fetch users:", err);
      toast.error(
        err.response?.data?.message || "Failed to load users."
      );
    } finally {
      setUsersLoading(false);
    }
  }, []);

  useEffect(() => {
    let mounted = true;

    const loadSettings = async () => {
      try {
        const res = await axios.get("/auth/me", {
          withCredentials: true,
        });

        if (!mounted) return;

        const userData = res.data.user;
        setUser(userData);

        if (userData.role === "admin") {
          try {
            setUsersLoading(true);

            const usersRes = await axios.get("/auth/users", {
              withCredentials: true,
            });

            if (mounted) {
              setUsers(
                Array.isArray(usersRes.data) ? usersRes.data : []
              );
            }
          } catch (err) {
            console.error("Failed to load users:", err);

            if (mounted) {
              toast.error("Could not load user management data.");
            }
          } finally {
            if (mounted) setUsersLoading(false);
          }
        }
      } catch (err) {
        console.error("Failed to load settings:", err);

        if (mounted) {
          toast.error(
            err.response?.data?.message || "Failed to load settings."
          );
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadSettings();

    return () => {
      mounted = false;
    };
  }, []);

  const handleRoleChange = async (e) => {
    e.preventDefault();

    if (!selectedUser || !newRole) {
      toast.error("Select a user and a role.");
      return;
    }

    const targetUser = users.find(
      (item) => item._id === selectedUser
    );

    if (!targetUser) {
      toast.error("Selected user could not be found.");
      return;
    }

    if (targetUser._id === user?._id || targetUser._id === user?.id) {
      toast.error("You cannot change your own role.");
      return;
    }

    if (targetUser.role === newRole) {
      toast.error("This user already has that role.");
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to change ${targetUser.name}'s role to ${newRole}?`
    );

    if (!confirmed) return;

    setRoleLoading(true);

    try {
      await axios.put(
        `/auth/users/${selectedUser}/role`,
        { role: newRole },
        { withCredentials: true }
      );

      toast.success("User role updated successfully.");

      setSelectedUser("");
      setNewRole("");

      await fetchAllUsers();
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Failed to update user role."
      );
    } finally {
      setRoleLoading(false);
    }
  };

  const filteredUsers = users.filter((item) => {
    const search = userSearch.toLowerCase().trim();

    return (
      item.name?.toLowerCase().includes(search) ||
      item.email?.toLowerCase().includes(search)
    );
  });

  const selectedUserData = users.find(
    (item) => item._id === selectedUser
  );

  const adminCount = users.filter(
    (item) => item.role === "admin"
  ).length;

  const customerCount = users.filter(
    (item) => item.role === "user"
  ).length;

  if (loading) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-3">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-red-600" />
        <p className="text-sm text-gray-500">
          Loading settings...
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6 pb-8">

      {/* Page Header */}
      <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-red-600">
              Administration
            </p>

            <h1 className="mt-1 text-2xl font-bold tracking-tight text-gray-900">
              Settings
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              Manage administrative settings and user permissions.
            </p>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-200 font-bold text-gray-700">
              {(user?.name || "A").charAt(0).toUpperCase()}
            </div>

            <div>
              <p className="text-sm font-semibold text-gray-900">
                {user?.name || "Administrator"}
              </p>
              <p className="text-xs capitalize text-gray-500">
                {user?.role}
              </p>
            </div>

            <ShieldCheck size={19} className="text-emerald-600" />
          </div>
        </div>
      </div>

      {/* Account Settings Information */}
      <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-gray-700">
              <UserRound size={21} />
            </div>

            <div>
              <h2 className="font-bold text-gray-900">
                Personal Account Settings
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Update your personal information and password from your Profile page.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-sm font-medium text-gray-500">
            <LockKeyhole size={16} />
            Managed in Profile
          </div>
        </div>
      </section>

      {/* Access Management */}
      {isAdmin ? (
        <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">

          <div className="border-b border-gray-100 p-5 sm:p-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <SectionHeader
                icon={Users}
                title="User Access Management"
                description="Manage registered accounts and their access permissions."
              />

              <button
                type="button"
                onClick={fetchAllUsers}
                disabled={usersLoading}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
              >
                <RefreshCw
                  size={15}
                  className={usersLoading ? "animate-spin" : ""}
                />
                Refresh
              </button>
            </div>

            {/* Statistics */}
            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium text-gray-500">
                    Total Accounts
                  </p>
                  <Users size={18} className="text-gray-400" />
                </div>
                <p className="mt-2 text-2xl font-bold text-gray-900">
                  {users.length}
                </p>
              </div>

              <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium text-gray-500">
                    Administrators
                  </p>
                  <ShieldCheck size={18} className="text-red-500" />
                </div>
                <p className="mt-2 text-2xl font-bold text-gray-900">
                  {adminCount}
                </p>
              </div>

              <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium text-gray-500">
                    Customers
                  </p>
                  <UserRound size={18} className="text-gray-400" />
                </div>
                <p className="mt-2 text-2xl font-bold text-gray-900">
                  {customerCount}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 p-5 sm:p-6 xl:grid-cols-2">

            {/* Role Management Form */}
            <div>
              <div className="mb-5 flex items-center gap-2">
                <UserCog size={19} className="text-gray-600" />
                <h3 className="font-bold text-gray-900">
                  Change User Role
                </h3>
              </div>

              <form onSubmit={handleRoleChange} className="space-y-4">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Select Account
                  </label>

                  <select
                    value={selectedUser}
                    onChange={(e) => {
                      const id = e.target.value;
                      setSelectedUser(id);

                      const target = users.find(
                        (item) => item._id === id
                      );

                      setNewRole(target?.role || "");
                    }}
                    className={inputClass}
                    required
                  >
                    <option value="">Choose an account</option>

                    {users
                      .filter(
                        (item) =>
                          item._id !== user?._id &&
                          item._id !== user?.id
                      )
                      .map((item) => (
                        <option key={item._id} value={item._id}>
                          {item.name} ({item.email})
                        </option>
                      ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    New Role
                  </label>

                  <select
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value)}
                    className={inputClass}
                    required
                    disabled={!selectedUser}
                  >
                    <option value="">Select a role</option>
                    <option value="user">User / Customer</option>
                    <option value="admin">Administrator</option>
                  </select>
                </div>

                {selectedUserData && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-3">
                    <p className="flex items-center gap-2 text-xs font-semibold text-amber-800">
                      <AlertCircle size={15} />
                      You are changing this account's permissions.
                    </p>
                    <p className="mt-1 text-xs text-amber-700">
                      Current role: {selectedUserData.role}
                    </p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={
                    roleLoading ||
                    !selectedUser ||
                    !newRole ||
                    selectedUserData?.role === newRole
                  }
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gray-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <ShieldCheck size={16} />
                  {roleLoading ? "Updating..." : "Update Permissions"}
                </button>
              </form>

              <div className="mt-5 rounded-xl border border-gray-200 bg-gray-50 p-4">
                <p className="flex items-center gap-2 text-xs font-semibold text-gray-700">
                  <Shield size={15} />
                  Permission Management
                </p>
                <p className="mt-2 text-xs leading-relaxed text-gray-500">
                  Administrators have access to the admin panel. Customers
                  have access to normal shopping features. You cannot change
                  your own role.
                </p>
              </div>
            </div>

            {/* Registered User List */}
            <div>
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-bold text-gray-900">
                  Registered Accounts
                </h3>
                <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-600">
                  {filteredUsers.length} results
                </span>
              </div>

              <div className="relative mb-4">
                <Search
                  size={17}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type="text"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="Search by name or email..."
                  className={`${inputClass} pl-11`}
                />
              </div>

              <div className="max-h-[390px] space-y-2 overflow-y-auto pr-1">
                {usersLoading ? (
                  <div className="flex flex-col items-center justify-center gap-3 py-12">
                    <RefreshCw size={23} className="animate-spin text-gray-400" />
                    <p className="text-sm text-gray-500">Loading accounts...</p>
                  </div>
                ) : filteredUsers.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-gray-200 py-12 text-center">
                    <Users size={28} className="mx-auto text-gray-300" />
                    <p className="mt-3 text-sm font-medium text-gray-700">
                      No accounts found
                    </p>
                    <p className="mt-1 text-xs text-gray-400">
                      Try another search term.
                    </p>
                  </div>
                ) : (
                  filteredUsers.map((item) => (
                    <div
                      key={item._id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-gray-100 p-3 transition hover:border-gray-200 hover:bg-gray-50"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gray-100 text-sm font-bold text-gray-600">
                          {(item.name || "U").charAt(0).toUpperCase()}
                        </div>

                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-gray-900">
                            {item.name || "Unknown"}
                            {(item._id === user?._id ||
                              item._id === user?.id) && (
                              <span className="ml-2 text-xs font-medium text-gray-400">
                                (You)
                              </span>
                            )}
                          </p>
                          <p className="truncate text-xs text-gray-500">
                            {item.email}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${
                          item.role === "admin"
                            ? "bg-red-50 text-red-700"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {item.role === "admin" ? "Admin" : "Customer"}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </section>
      ) : (
        <section className="rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
          <Shield size={32} className="mx-auto text-gray-300" />
          <h2 className="mt-3 font-bold text-gray-900">
            Administrative Settings
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            User access management is available to administrators only.
          </p>
        </section>
      )}

      {/* Footer */}
      <div className="flex items-start gap-3 rounded-xl border border-gray-200 bg-gray-50 p-4">
        <CheckCircle size={18} className="mt-0.5 shrink-0 text-emerald-600" />
        <div>
          <p className="text-sm font-semibold text-gray-800">
            Settings and permissions
          </p>
          <p className="mt-1 text-xs leading-relaxed text-gray-500">
            Changes to user roles affect account permissions. Always verify
            the selected account before updating its access level.
          </p>
        </div>
      </div>
    </div>
  );
}

export default Settings;
