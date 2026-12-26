
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";

export default function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError("");

      const res = await axios.get("/auth/users", {
        withCredentials: true,
      });

      setUsers(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("Failed to fetch users:", err);
      setError(err.response?.data?.message || "Failed to load users.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const filteredUsers = users.filter(
    (user) =>
      user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getInitial = (name) => name?.trim()?.charAt(0)?.toUpperCase() || "?";

  if (loading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        <div className="h-9 w-9 animate-spin rounded-full border-4 border-gray-200 border-t-gray-800" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            Customers
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            View customer profiles and their purchase activity.
          </p>
        </div>

        <button
          onClick={fetchUsers}
          className="rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
        >
          Refresh
        </button>
      </div>

      {/* Search */}
      <div className="max-w-lg">
        <input
          type="text"
          placeholder="Search customers by name or email..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 outline-none transition placeholder:text-gray-400 focus:border-gray-400 focus:ring-2 focus:ring-gray-100"
        />
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4">
          <p className="text-sm text-red-700">{error}</p>
          <button
            onClick={fetchUsers}
            className="mt-2 text-sm font-semibold text-red-700 hover:underline"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Customer List */}
      {!error && (
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
          {filteredUsers.length > 0 ? (
            <div className="divide-y divide-gray-100">
              {filteredUsers.map((user) => (
                <Link
                  key={user._id}
                  to={`/admin/users/${user._id}`}
                  className="group flex items-center justify-between gap-4 px-5 py-4 transition hover:bg-gray-50"
                >
                  <div className="flex min-w-0 items-center gap-4">
                    {/* Simple profile avatar */}
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gray-200 bg-gray-100 text-sm font-semibold text-gray-700">
                      {getInitial(user.name)}
                    </div>

                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-semibold text-gray-900 group-hover:text-gray-700">
                        {user.name || "Unnamed Customer"}
                      </h3>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2 text-gray-400 transition group-hover:text-gray-700">
                    <span className="hidden text-xs font-medium sm:inline">
                      View Profile
                    </span>
                    <svg
                      className="h-5 w-5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.8}
                        d="m9 18 6-6-6-6"
                      />
                    </svg>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="px-4 py-16 text-center">
              <p className="font-medium text-gray-700">
                {searchTerm ? "No matching customers found." : "No customers found."}
              </p>
              <p className="mt-1 text-sm text-gray-400">
                {searchTerm
                  ? "Try searching with another name or email."
                  : "Registered customers will appear here."}
              </p>
            </div>
          )}
        </div>
      )}

      {!error && filteredUsers.length > 0 && (
        <p className="text-right text-xs text-gray-400">
          Showing {filteredUsers.length} of {users.length} customers
        </p>
      )}
    </div>
  );
}
