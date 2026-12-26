
import { useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";

const LIMIT = 20;

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getInitial = (name) =>
  name?.trim()?.charAt(0)?.toUpperCase() || "?";

export default function AdminContacts() {
  const [contacts, setContacts] = useState([]);
  const [selectedContact, setSelectedContact] = useState(null);

  const [loading, setLoading] = useState(true);
  const [openingMessage, setOpeningMessage] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [filter, setFilter] = useState("all");

  const [unreadCount, setUnreadCount] = useState(0);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalContacts: 0,
  });

  const [page, setPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);

  // Fetch message previews (without full message contents)
  useEffect(() => {
    let cancelled = false;

    const fetchContacts = async () => {
      try {
        setLoading(true);
        setError("");

        const res = await axios.get("/admin/contacts", {
          params: {
            page,
            limit: LIMIT,
            search: searchTerm.trim(),
            status: filter,
          },
          withCredentials: true,
        });

        if (cancelled) return;

        setContacts(res.data.contacts || []);
        setUnreadCount(res.data.unreadCount || 0);
        setPagination(
          res.data.pagination || {
            currentPage: 1,
            totalPages: 1,
            totalContacts: 0,
          }
        );
      } catch (err) {
        if (cancelled) return;

        console.error("Fetch contacts error:", err);

        const message =
          err.response?.data?.message || "Failed to load messages.";

        setError(message);
        toast.error(message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchContacts();

    return () => {
      cancelled = true;
    };
  }, [page, filter, searchTerm, refreshKey]);

  // Open a message and mark it as read
  const openMessage = async (id) => {
    try {
      setOpeningMessage(true);

      const res = await axios.get(`/admin/contacts/${id}`, {
        withCredentials: true,
      });

      const contact = res.data.contact;

      setSelectedContact(contact);

      // Update the inbox immediately
      setContacts((previous) =>
        previous.map((item) =>
          item._id === id
            ? { ...item, status: "read" }
            : item
        )
      );

      if (contact.status === "read") {
        setUnreadCount((previous) => Math.max(0, previous - 1));
      }

    } catch (err) {
      console.error("Open contact error:", err);

      toast.error(
        err.response?.data?.message || "Could not open this message."
      );
    } finally {
      setOpeningMessage(false);
    }
  };

  // Change read/unread status manually
  const toggleReadStatus = async (contact) => {
    const newStatus =
      contact.status === "unread" ? "read" : "unread";

    try {
      const res = await axios.patch(
        `/admin/contacts/${contact._id}`,
        { status: newStatus },
        { withCredentials: true }
      );

      const updatedContact = res.data.contact;

      setContacts((previous) =>
        previous.map((item) =>
          item._id === contact._id
            ? { ...item, status: updatedContact.status }
            : item
        )
      );

      if (selectedContact?._id === contact._id) {
        setSelectedContact(updatedContact);
      }

      setUnreadCount((previous) =>
        Math.max(
          0,
          previous + (newStatus === "unread" ? 1 : -1)
        )
      );

      toast.success(
        newStatus === "read"
          ? "Marked as read"
          : "Marked as unread"
      );
    } catch (err) {
      toast.error("Failed to update message status.");
    }
  };

  // Delete a message
  const handleDelete = async (contact) => {
    const confirmed = window.confirm(
      `Delete the message from ${contact.name}? This cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setDeleting(true);

      await axios.delete(`/admin/contacts/${contact._id}`, {
        withCredentials: true,
      });

      setContacts((previous) =>
        previous.filter((item) => item._id !== contact._id)
      );

      if (contact.status === "unread") {
        setUnreadCount((previous) => Math.max(0, previous - 1));
      }

      if (selectedContact?._id === contact._id) {
        setSelectedContact(null);
      }

      setPagination((previous) => ({
        ...previous,
        totalContacts: Math.max(0, previous.totalContacts - 1),
      }));

      toast.success("Message deleted successfully.");

      setRefreshKey((previous) => previous + 1);
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Failed to delete message."
      );
    } finally {
      setDeleting(false);
    }
  };

  const changeFilter = (newFilter) => {
    setFilter(newFilter);
    setPage(1);
  };

  const handleSearch = (value) => {
    setSearchTerm(value);
    setPage(1);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-6">

        {/* Page Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#BE1E2D]">
              Customer Support
            </p>

            <h1 className="mt-1 text-2xl font-bold text-gray-900">
              Contact Messages
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              Manage customer inquiries and support messages.
            </p>
          </div>

          <button
            onClick={() => setRefreshKey((previous) => previous + 1)}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:border-gray-400 hover:bg-gray-100 disabled:opacity-50"
          >
            <span>↻</span>
            Refresh
          </button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-gray-500">
              Total messages
            </p>
            <p className="mt-2 text-2xl font-bold text-gray-900">
              {pagination.totalContacts}
            </p>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-gray-500">
              Unread messages
            </p>
            <p className="mt-2 text-2xl font-bold text-[#BE1E2D]">
              {unreadCount}
            </p>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-gray-500">
              Read messages
            </p>
            <p className="mt-2 text-2xl font-bold text-emerald-600">
              {Math.max(0, pagination.totalContacts - unreadCount)}
            </p>
          </div>
        </div>

        {/* Inbox */}
        <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

          {/* Search and Filters */}
          <div className="border-b border-gray-200 p-4 sm:p-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

              <div className="relative w-full lg:max-w-md">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                  ⌕
                </span>

                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => handleSearch(e.target.value)}
                  placeholder="Search by name, email or subject..."
                  className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-9 pr-4 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#BE1E2D] focus:ring-2 focus:ring-red-100"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                {[
                  { label: "All messages", value: "all" },
                  { label: "Unread", value: "unread" },
                  { label: "Read", value: "read" },
                ].map((item) => (
                  <button
                    key={item.value}
                    onClick={() => changeFilter(item.value)}
                    className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                      filter === item.value
                        ? "bg-[#BE1E2D] text-white"
                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    }`}
                  >
                    {item.label}
                    {item.value === "unread" && unreadCount > 0 && (
                      <span className="ml-2 rounded-full bg-white/20 px-2 py-0.5 text-xs">
                        {unreadCount}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Inbox Heading */}
          <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
            <div>
              <h2 className="font-semibold text-gray-900">
                Inbox
              </h2>
              <p className="mt-1 text-xs text-gray-500">
                {pagination.totalContacts} message(s)
              </p>
            </div>

            <span className="text-xs font-medium text-gray-400">
              Newest first
            </span>
          </div>

          {/* Error */}
          {error && (
            <div className="m-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
              <button
                onClick={() => setRefreshKey((previous) => previous + 1)}
                className="ml-2 font-semibold underline"
              >
                Try again
              </button>
            </div>
          )}

          {/* Loading */}
          {loading ? (
            <div className="flex min-h-64 items-center justify-center">
              <div className="h-9 w-9 animate-spin rounded-full border-4 border-gray-200 border-t-[#BE1E2D]" />
            </div>
          ) : contacts.length === 0 ? (
            <div className="px-5 py-20 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 text-2xl text-gray-400">
                ✉
              </div>

              <h3 className="mt-4 font-semibold text-gray-900">
                No messages found
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                {searchTerm
                  ? "Try another search term."
                  : filter === "unread"
                  ? "You have no unread messages."
                  : filter === "read"
                  ? "You have no read messages."
                  : "Customer messages will appear here."}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {contacts.map((contact) => {
                const isUnread = contact.status === "unread";

                return (
                  <div
                    key={contact._id}
                    className={`group flex items-start gap-3 px-4 py-4 transition hover:bg-gray-50 sm:gap-4 sm:px-5 ${
                      isUnread ? "bg-red-50/30" : "bg-white"
                    }`}
                  >
                    {/* Unread indicator */}
                    <div className="flex w-2 flex-shrink-0 justify-center pt-5">
                      {isUnread && (
                        <span className="h-2.5 w-2.5 rounded-full bg-[#BE1E2D]" />
                      )}
                    </div>

                    {/* Avatar */}
                    <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-gray-100 text-sm font-bold text-gray-600">
                      {getInitial(contact.name)}
                    </div>

                    {/* Message preview */}
                    <button
                      onClick={() => openMessage(contact._id)}
                      className="min-w-0 flex-1 text-left"
                    >
                      <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-center">
                        <p className={`truncate text-sm ${
                          isUnread
                            ? "font-bold text-gray-900"
                            : "font-semibold text-gray-700"
                        }`}>
                          {contact.name}
                        </p>

                        <span className="flex-shrink-0 text-xs text-gray-400">
                          {formatDate(contact.createdAt)}
                        </span>
                      </div>

                      <div className="mt-1 flex flex-wrap items-center gap-2">
                        <p className={`truncate text-sm ${
                          isUnread
                            ? "font-semibold text-gray-800"
                            : "font-medium text-gray-600"
                        }`}>
                          {contact.subject}
                        </p>

                        {isUnread && (
                          <span className="rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#BE1E2D]">
                            Unread
                          </span>
                        )}

                        {contact.status === "read" && (
                          <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-gray-500">
                            Read
                          </span>
                        )}
                      </div>

                      <p className="mt-1 truncate text-xs text-gray-400">
                        {contact.email}
                      </p>

                      <p className="mt-1 text-xs text-gray-400">
                        Click to open message
                      </p>
                    </button>

                    {/* Actions */}
                    <div className="flex flex-shrink-0 items-center gap-1">
                      <button
                        onClick={() => toggleReadStatus(contact)}
                        title={isUnread ? "Mark as read" : "Mark as unread"}
                        className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-[#BE1E2D]"
                      >
                        {isUnread ? "✓" : "●"}
                      </button>

                      <button
                        onClick={() => handleDelete(contact)}
                        title="Delete message"
                        className="rounded-lg p-2 text-gray-400 transition hover:bg-red-50 hover:text-red-600"
                      >
                        ×
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Pagination */}
          {!loading && pagination.totalPages > 1 && (
            <div className="flex flex-col gap-3 border-t border-gray-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-gray-500">
                Page {pagination.currentPage} of {pagination.totalPages}
              </p>

              <div className="flex gap-2">
                <button
                  disabled={!pagination.hasPrevPage}
                  onClick={() => setPage((previous) => Math.max(1, previous - 1))}
                  className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Previous
                </button>

                <button
                  disabled={!pagination.hasNextPage}
                  onClick={() => setPage((previous) => previous + 1)}
                  className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Message Details Modal */}
      {(openingMessage || selectedContact) && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => {
            if (!openingMessage) setSelectedContact(null);
          }}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {openingMessage ? (
              <div className="flex min-h-64 items-center justify-center">
                <div className="h-9 w-9 animate-spin rounded-full border-4 border-gray-200 border-t-[#BE1E2D]" />
              </div>
            ) : selectedContact && (
              <>
                {/* Modal Header */}
                <div className="flex items-start justify-between border-b border-gray-200 px-5 py-5 sm:px-7">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-[#BE1E2D]">
                      Customer Message
                    </p>

                    <h2 className="mt-1 text-xl font-bold text-gray-900">
                      {selectedContact.subject}
                    </h2>

                    <p className="mt-1 text-xs text-gray-400">
                      Received {formatDate(selectedContact.createdAt)}
                    </p>
                  </div>

                  <button
                    onClick={() => setSelectedContact(null)}
                    className="rounded-lg p-2 text-xl text-gray-400 hover:bg-gray-100 hover:text-gray-800"
                    aria-label="Close message"
                  >
                    ×
                  </button>
                </div>

                {/* Customer Information */}
                <div className="border-b border-gray-100 px-5 py-5 sm:px-7">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gray-100 font-bold text-gray-600">
                      {getInitial(selectedContact.name)}
                    </div>

                    <div className="min-w-0">
                      <p className="font-semibold text-gray-900">
                        {selectedContact.name}
                      </p>

                      <a
                        href={`mailto:${selectedContact.email}`}
                        className="break-all text-sm text-[#BE1E2D] hover:underline"
                      >
                        {selectedContact.email}
                      </a>
                    </div>
                  </div>
                </div>

                {/* Full Message */}
                <div className="px-5 py-6 sm:px-7">
                  <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
                    Message
                  </p>

                  <div className="rounded-xl border border-gray-200 bg-gray-50 p-5">
                    <p className="whitespace-pre-wrap break-words text-sm leading-7 text-gray-700">
                      {selectedContact.message}
                    </p>
                  </div>
                </div>

                {/* Modal Footer */}
                <div className="flex flex-col-reverse justify-between gap-3 border-t border-gray-200 px-5 py-4 sm:flex-row sm:items-center sm:px-7">
                  <button
                    onClick={() => handleDelete(selectedContact)}
                    disabled={deleting}
                    className="rounded-lg border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                  >
                    {deleting ? "Deleting..." : "Delete message"}
                  </button>

                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => toggleReadStatus(selectedContact)}
                      className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
                    >
                      Mark as unread
                    </button>

                    <a
                      href={`mailto:${selectedContact.email}?subject=${encodeURIComponent(
                        `Re: ${selectedContact.subject}`
                      )}`}
                      className="rounded-lg bg-[#BE1E2D] px-5 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-[#9f1825]"
                    >
                      Reply by email
                    </a>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
