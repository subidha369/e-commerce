import { useEffect, useState } from "react";
import axios from "axios";

export default function AdminContacts() {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedContact, setSelectedContact] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  const fetchContacts = async () => {
    try {
      const res = await axios.get("/admin/contacts", { withCredentials: true });
      setContacts(res.data.contacts || res.data);
    } catch (err) {
      setError("Failed to load messages.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContacts();
  }, []);

  const handleDelete = async (id) => {
    if (!confirm("Delete this message?")) return;
    try {
      await axios.delete(`/admin/contacts/${id}`, { withCredentials: true });
      setContacts(contacts.filter((c) => c._id !== id));
      if (selectedContact?._id === id) setSelectedContact(null);
    } catch (err) {
      alert("Failed to delete.");
    }
  };

  const filteredContacts = contacts.filter(msg =>
    msg.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    msg.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    msg.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
    msg.message.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-primary-50 flex items-center justify-center p-8">
        <div className="text-center">
          <div className="animate-spin h-12 w-12 border-4 border-primary-600 border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-primary-600 font-medium">Loading messages...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-primary-50 flex items-center justify-center p-8">
        <div className="bg-white border border-primary-200 rounded-xl p-8 max-w-md w-full text-center shadow-lg shadow-primary-500/10">
          <span className="text-4xl mb-4 block">⚠️</span>
          <h3 className="text-primary-800 font-semibold text-lg mb-2">Error</h3>
          <p className="text-primary-600">{error}</p>
          <button
            onClick={fetchContacts}
            className="mt-4 bg-primary-600 hover:bg-primary-700 text-white px-6 py-2 rounded-lg text-sm transition"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-primary-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-2xl border border-primary-200 p-6 mb-6 shadow-lg shadow-primary-500/5">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-primary-900 flex items-center gap-3">
                📩 Contact Submissions
                <span className="bg-primary-100 text-primary-700 px-3 py-1 rounded-full text-sm font-semibold">
                  {contacts.length}
                </span>
              </h1>
              <p className="text-primary-500 text-sm mt-1">
                Manage and respond to customer inquiries
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search messages..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full sm:w-64 px-4 py-2 pl-10 border border-primary-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 bg-primary-50 text-primary-900 placeholder-primary-400"
                />
                <svg className="absolute left-3 top-2.5 w-4 h-4 text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <button
                onClick={fetchContacts}
                className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg text-sm transition flex items-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                Refresh
              </button>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-xl border border-primary-200 p-4 shadow-lg shadow-primary-500/5">
            <p className="text-primary-400 text-xs font-medium uppercase tracking-wider">Total Messages</p>
            <p className="text-primary-800 text-2xl font-bold">{contacts.length}</p>
          </div>
          <div className="bg-white rounded-xl border border-primary-200 p-4 shadow-lg shadow-primary-500/5">
            <p className="text-primary-400 text-xs font-medium uppercase tracking-wider">Today</p>
            <p className="text-primary-800 text-2xl font-bold">
              {contacts.filter(msg => new Date(msg.createdAt).toDateString() === new Date().toDateString()).length}
            </p>
          </div>
          <div className="bg-white rounded-xl border border-primary-200 p-4 shadow-lg shadow-primary-500/5">
            <p className="text-primary-400 text-xs font-medium uppercase tracking-wider">This Week</p>
            <p className="text-primary-800 text-2xl font-bold">
              {contacts.filter(msg => {
                const weekAgo = new Date();
                weekAgo.setDate(weekAgo.getDate() - 7);
                return new Date(msg.createdAt) >= weekAgo;
              }).length}
            </p>
          </div>
        </div>

        {/* Messages List */}
        {filteredContacts.length === 0 ? (
          <div className="bg-white rounded-2xl border border-primary-200 p-12 text-center shadow-lg shadow-primary-500/5">
            <span className="text-5xl mb-4 block">📭</span>
            <h3 className="text-primary-800 font-semibold text-lg mb-2">
              {searchTerm ? "No matching messages found" : "No messages yet"}
            </h3>
            <p className="text-primary-500 text-sm">
              {searchTerm ? "Try adjusting your search terms" : "Messages will appear here when customers contact you"}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredContacts.map((msg) => (
              <div
                key={msg._id}
                className="bg-white rounded-xl border border-primary-200 p-6 hover:border-primary-300 hover:shadow-lg hover:shadow-primary-500/10 transition-all duration-200"
              >
                <div className="flex flex-col lg:flex-row lg:items-start gap-4">
                  {/* Avatar / Icon */}
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 rounded-full bg-primary-100 flex items-center justify-center text-primary-600 font-semibold text-lg">
                      {msg.name.charAt(0).toUpperCase()}
                    </div>
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                      <div className="flex-1">
                        <div className="flex items-center flex-wrap gap-2 mb-1">
                          <h3 className="text-primary-900 font-semibold text-lg">
                            {msg.name}
                          </h3>
                          <span className="bg-primary-100 text-primary-700 px-2.5 py-0.5 rounded-full text-xs font-medium">
                            {msg.subject}
                          </span>
                        </div>
                        <a
                          href={`mailto:${msg.email}`}
                          className="text-primary-600 hover:text-primary-700 text-sm flex items-center gap-1"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                          </svg>
                          {msg.email}
                        </a>
                      </div>
                      <div className="flex items-center gap-3 flex-shrink-0">
                        <span className="text-primary-400 text-xs whitespace-nowrap">
                          {new Date(msg.createdAt).toLocaleString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </span>
                        <button
                          onClick={() => handleDelete(msg._id)}
                          className="text-primary-400 hover:text-primary-700 transition p-1 rounded hover:bg-primary-50"
                          title="Delete"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </div>

                    {/* Message Preview */}
                    <div className="mt-3 p-4 bg-primary-50 rounded-lg border border-primary-100">
                      <p className="text-primary-700 text-sm whitespace-pre-wrap leading-relaxed">
                        {msg.message.length > 200 ? (
                          <>
                            {msg.message.substring(0, 200)}...
                            <button
                              onClick={() => setSelectedContact(selectedContact?._id === msg._id ? null : msg)}
                              className="text-primary-600 hover:text-primary-700 font-medium ml-1"
                            >
                              {selectedContact?._id === msg._id ? 'Show less' : 'Read more'}
                            </button>
                          </>
                        ) : (
                          msg.message
                        )}
                      </p>
                      {selectedContact?._id === msg._id && msg.message.length > 200 && (
                        <div className="mt-2 pt-3 border-t border-primary-200">
                          <p className="text-primary-700 text-sm whitespace-pre-wrap leading-relaxed">
                            {msg.message}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}