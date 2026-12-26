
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

const statusStyles = {
  unread: "bg-gray-900 text-white",
  read: "bg-gray-100 text-gray-600",
  replied: "bg-emerald-50 text-emerald-700",
  archived: "bg-gray-200 text-gray-600",
};

export default function AdminContacts() {
  const [contacts, setContacts] = useState([]);
  const [selectedContact, setSelectedContact] = useState(null);

  const [loading, setLoading] = useState(true);
  const [openingMessage, setOpeningMessage] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [sendingReply, setSendingReply] = useState(false);

  const [replyText, setReplyText] = useState("");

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

  // Fetch contact previews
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

  // Open message and mark as read
  const openMessage = async (id) => {
    try {
      setOpeningMessage(true);
      setReplyText("");
      setSelectedContact(null);

      // Check the original status before the API marks it as read.
      const previousContact = contacts.find(
        (item) => item._id === id
      );

      const wasUnread = previousContact?.status === "unread";

      const res = await axios.get(`/admin/contacts/${id}`, {
        withCredentials: true,
      });

      const contact = res.data.contact;

      setSelectedContact(contact);

      setContacts((previous) =>
        previous.map((item) =>
          item._id === id
            ? { ...item, status: contact.status }
            : item
        )
      );

      if (wasUnread) {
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

  // Manually change read/unread status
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

      // Adjust unread count only when the unread state changes.
      if (contact.status !== "unread" && newStatus === "unread") {
        setUnreadCount((previous) => previous + 1);
      } else if (
        contact.status === "unread" &&
        newStatus !== "unread"
      ) {
        setUnreadCount((previous) => Math.max(0, previous - 1));
      }

      toast.success(
        newStatus === "read"
          ? "Marked as read"
          : "Marked as unread"
      );
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Failed to update message status."
      );
    }
  };

  // Send reply to customer
  const handleSendReply = async () => {
    if (!selectedContact) return;

    if (!replyText.trim()) {
      toast.error("Please write a reply first.");
      return;
    }

    if (replyText.trim().length > 5000) {
      toast.error("Reply cannot exceed 5000 characters.");
      return;
    }

    try {
      setSendingReply(true);

      const res = await axios.post(
        `/admin/contacts/${selectedContact._id}/reply`,
        { reply: replyText.trim() },
        { withCredentials: true }
      );

      const updatedContact = res.data.contact;

      setSelectedContact(updatedContact);

      setContacts((previous) =>
        previous.map((item) =>
          item._id === updatedContact._id
            ? { ...item, status: "replied" }
            : item
        )
      );

      setReplyText("");

      toast.success("Reply sent successfully!");
    } catch (err) {
      console.error("Send reply error:", err);

      toast.error(
        err.response?.data?.message ||
          "Failed to send reply. Please try again."
      );
    } finally {
      setSendingReply(false);
    }
  };

  // Delete message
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

  const closeModal = () => {
    if (sendingReply || deleting) return;

    setSelectedContact(null);
    setReplyText("");
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-6">

        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gray-500">
              Customer Support
            </p>

            <h1 className="mt-2 text-2xl font-bold tracking-tight text-gray-950">
              Contact Messages
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              Manage customer inquiries and send email replies.
            </p>
          </div>

          <button
            onClick={() => setRefreshKey((previous) => previous + 1)}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-100 disabled:opacity-50"
          >
            <span>↻</span>
            Refresh
          </button>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <p className="text-sm font-medium text-gray-500">
              Total messages
            </p>

            <p className="mt-2 text-2xl font-bold text-gray-950">
              {pagination.totalContacts}
            </p>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <p className="text-sm font-medium text-gray-500">
              Unread messages
            </p>

            <p className="mt-2 text-2xl font-bold text-gray-950">
              {unreadCount}
            </p>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <p className="text-sm font-medium text-gray-500">
              Read / replied
            </p>

            <p className="mt-2 text-2xl font-bold text-gray-950">
              {Math.max(0, pagination.totalContacts - unreadCount)}
            </p>
          </div>
        </div>

        {/* Inbox */}
        <section className="overflow-hidden rounded-xl border border-gray-200 bg-white">

          {/* Search and filters */}
          <div className="border-b border-gray-200 p-4 sm:p-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

              <div className="w-full lg:max-w-md">
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => handleSearch(e.target.value)}
                  placeholder="Search by name, email or subject..."
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-gray-800 focus:ring-2 focus:ring-gray-100"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                {[
                  { label: "All messages", value: "all" },
                  { label: "Unread", value: "unread" },
                  { label: "Read", value: "read" },
                  { label: "Replied", value: "replied" },
                ].map((item) => (
                  <button
                    key={item.value}
                    onClick={() => changeFilter(item.value)}
                    className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                      filter === item.value
                        ? "bg-gray-950 text-white"
                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    }`}
                  >
                    {item.label}

                    {item.value === "unread" && unreadCount > 0 && (
                      <span className="ml-2 rounded-full bg-white/15 px-2 py-0.5 text-xs">
                        {unreadCount}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Inbox heading */}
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
              <div className="h-9 w-9 animate-spin rounded-full border-4 border-gray-200 border-t-gray-900" />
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
                  : filter === "replied"
                  ? "You have no replied messages."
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
                      isUnread ? "bg-gray-50" : "bg-white"
                    }`}
                  >
                    <div className="flex w-2 flex-shrink-0 justify-center pt-5">
                      {isUnread && (
                        <span className="h-2.5 w-2.5 rounded-full bg-gray-950" />
                      )}
                    </div>

                    <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-gray-100 text-sm font-bold text-gray-600">
                      {getInitial(contact.name)}
                    </div>

                    <button
                      onClick={() => openMessage(contact._id)}
                      className="min-w-0 flex-1 text-left"
                    >
                      <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-center">
                        <p className={`truncate text-sm ${
                          isUnread
                            ? "font-bold text-gray-950"
                            : "font-semibold text-gray-700"
                        }`}>
                          {contact.name}
                        </p>

                        <span className="flex-shrink-0 text-xs text-gray-400">
                          {formatDate(contact.createdAt)}
                        </span>
                      </div>

                      <div className="mt-1 flex flex-wrap items-center gap-2">
                        <p className="truncate text-sm font-medium text-gray-700">
                          {contact.subject}
                        </p>

                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                          statusStyles[contact.status] || statusStyles.read
                        }`}>
                          {contact.status}
                        </span>
                      </div>

                      <p className="mt-1 truncate text-xs text-gray-400">
                        {contact.email}
                      </p>

                      <p className="mt-1 text-xs text-gray-400">
                        Click to open message
                      </p>
                    </button>

                    <div className="flex flex-shrink-0 items-center gap-1">
                      <button
                        onClick={() => toggleReadStatus(contact)}
                        title={isUnread ? "Mark as read" : "Mark as unread"}
                        className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-900"
                      >
                        {isUnread ? "✓" : "●"}
                      </button>

                      <button
                        onClick={() => handleDelete(contact)}
                        title="Delete message"
                        className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-900"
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

      {/* Message details modal */}
      {(openingMessage || selectedContact) && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onClick={closeModal}
        >
          <div
            className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {openingMessage ? (
              <div className="flex min-h-64 items-center justify-center">
                <div className="h-9 w-9 animate-spin rounded-full border-4 border-gray-200 border-t-gray-900" />
              </div>
            ) : selectedContact && (
              <>
                {/* Modal header */}
                <div className="flex items-start justify-between border-b border-gray-200 px-5 py-5 sm:px-7">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-widest text-gray-500">
                      Customer Message
                    </p>

                    <h2 className="mt-1 break-words text-xl font-bold text-gray-950">
                      {selectedContact.subject}
                    </h2>

                    <p className="mt-1 text-xs text-gray-400">
                      Received {formatDate(selectedContact.createdAt)}
                    </p>
                  </div>

                  <button
                    onClick={closeModal}
                    disabled={sendingReply || deleting}
                    className="rounded-lg p-2 text-xl text-gray-400 hover:bg-gray-100 hover:text-gray-900 disabled:opacity-40"
                    aria-label="Close message"
                  >
                    ×
                  </button>
                </div>

                {/* Customer information */}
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
                        className="break-all text-sm text-gray-600 hover:text-gray-950 hover:underline"
                      >
                        {selectedContact.email}
                      </a>
                    </div>
                  </div>
                </div>

                {/* Original message */}
                <div className="px-5 py-6 sm:px-7">
                  <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
                    Customer Message
                  </p>

                  <div className="rounded-xl border border-gray-200 bg-gray-50 p-5">
                    <p className="whitespace-pre-wrap break-words text-sm leading-7 text-gray-700">
                      {selectedContact.message}
                    </p>
                  </div>
                </div>

                {/* Previous replies */}
                {selectedContact.replyHistory?.length > 0 && (
                  <div className="border-t border-gray-100 px-5 py-6 sm:px-7">
                    <h3 className="mb-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Previous Replies ({selectedContact.replyHistory.length})
                    </h3>

                    <div className="space-y-4">
                      {[...selectedContact.replyHistory]
                        .reverse()
                        .map((item, index) => (
                          <div
                            key={item._id || index}
                            className="rounded-xl border border-gray-200 bg-white p-4"
                          >
                            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                              <span className="text-xs font-semibold text-gray-900">
                                GadgetHub Support
                              </span>

                              <span className="text-xs text-gray-400">
                                {formatDate(item.sentAt)}
                              </span>
                            </div>

                            <p className="whitespace-pre-wrap break-words text-sm leading-7 text-gray-600">
                              {item.message}
                            </p>
                          </div>
                        ))}
                    </div>
                  </div>
                )}

                {/* Reply editor */}
                <div className="border-t border-gray-200 px-5 py-6 sm:px-7">
                  <div className="mb-3">
                    <h3 className="text-sm font-bold text-gray-950">
                      Reply to customer
                    </h3>

                    <p className="mt-1 text-xs text-gray-500">
                      Your reply will be sent to {selectedContact.email}.
                    </p>
                  </div>

                  <textarea
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    rows={5}
                    maxLength={5000}
                    placeholder="Write your response here..."
                    disabled={sendingReply}
                    className="w-full resize-y rounded-xl border border-gray-300 bg-white p-4 text-sm leading-6 text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-gray-800 focus:ring-2 focus:ring-gray-100 disabled:bg-gray-50"
                  />

                  <div className="mt-2 flex items-center justify-between gap-3">
                    <span className="text-xs text-gray-400">
                      {replyText.length}/5000 characters
                    </span>

                    <button
                      onClick={handleSendReply}
                      disabled={sendingReply || !replyText.trim()}
                      className="inline-flex items-center justify-center gap-2 rounded-lg bg-gray-950 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {sendingReply ? (
                        <>
                          <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                          Sending...
                        </>
                      ) : (
                        <>
                          <span>➤</span>
                          Send Reply
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Modal footer */}
                <div className="flex flex-col-reverse justify-between gap-3 border-t border-gray-200 px-5 py-4 sm:flex-row sm:items-center sm:px-7">
                  <button
                    onClick={() => handleDelete(selectedContact)}
                    disabled={deleting || sendingReply}
                    className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-100 disabled:opacity-50"
                  >
                    {deleting ? "Deleting..." : "Delete message"}
                  </button>

                  <button
                    onClick={() => toggleReadStatus(selectedContact)}
                    disabled={sendingReply || deleting}
                    className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-100 disabled:opacity-50"
                  >
                    Mark as unread
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
