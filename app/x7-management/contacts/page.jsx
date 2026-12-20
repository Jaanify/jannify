"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

const STATUS_TABS = [
  { key: "all", label: "All" },
  { key: "unread", label: "Unread" },
  { key: "read", label: "Read" },
  { key: "archived", label: "Archived" },
];

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleString(undefined, {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
      });
}

export default function AdminContactsPage() {
  const [queries, setQueries] = useState([]);
  const [counts, setCounts] = useState({ all: 0, unread: 0, read: 0, archived: 0 });
  const [status, setStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [busy, setBusy] = useState(false);
  const searchTimer = useRef(null);

  const selected = useMemo(
    () => queries.find((q) => q.id === selectedId) || null,
    [queries, selectedId],
  );

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      if (status !== "all") params.set("status", status);
      if (debouncedSearch.trim()) params.set("search", debouncedSearch.trim());
      const res = await fetch(`/api/admin/contacts?${params.toString()}`, {
        cache: "no-store",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Failed to load contact queries.");
      setQueries(data.queries || []);
      setCounts(data.counts || { all: 0, unread: 0, read: 0, archived: 0 });
      setSelectedId((current) => {
        if (current && (data.queries || []).some((q) => q.id === current)) return current;
        return (data.queries || [])[0]?.id ?? null;
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [status, debouncedSearch]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (selected) setReplyText(selected.adminReply || "");
    // Only reset the draft when switching to a different query.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId]);

  function handleSearchChange(value) {
    setSearch(value);
    clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => setDebouncedSearch(value), 350);
  }

  async function patchQuery(id, payload, successMessage) {
    setBusy(true);
    setError("");
    setSuccess("");
    try {
      const res = await fetch(`/api/admin/contacts/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not update this query.");
      if (data.query) {
        setQueries((prev) => prev.map((q) => (q.id === id ? data.query : q)));
      }
      if (successMessage) setSuccess(successMessage);
      // Refresh counts (and list order) from the server.
      load();
      return data;
    } catch (err) {
      setError(err.message);
      return null;
    } finally {
      setBusy(false);
    }
  }

  async function selectQuery(query) {
    setSelectedId(query.id);
    setSuccess("");
    if (query.status === "unread") {
      // Opening an unread query marks it as read.
      const data = await patchQuery(query.id, { status: "read" });
      if (data?.query) {
        setQueries((prev) => prev.map((q) => (q.id === query.id ? data.query : q)));
      }
    }
  }

  async function handleReply(e) {
    e.preventDefault();
    if (!selected || !replyText.trim()) return;
    const data = await patchQuery(
      selected.id,
      { reply: replyText.trim() },
      "Reply saved.",
    );
    if (data) {
      setSuccess(
        data.emailDelivered
          ? "Reply sent to the visitor by email."
          : "Reply saved in the panel. (Email not configured — set RESEND_API_KEY / CONTACT_FROM_EMAIL to deliver by email.)",
      );
    }
  }

  async function handleDelete(query) {
    if (!confirm(`Permanently delete the message from ${query.fullName}?`)) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/admin/contacts/${query.id}`, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not delete this query.");
      setQueries((prev) => {
        const next = prev.filter((q) => q.id !== query.id);
        setSelectedId(next[0]?.id ?? null);
        return next;
      });
      setSuccess("Query deleted.");
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="adm-main">
      <header className="adm-page-head">
        <div>
          <h1>Contact Queries</h1>
          <p>Website contact form submissions — view, reply, mark read/unread, or archive.</p>
        </div>
      </header>

      {error && <div className="adm-alert error" role="alert">{error}</div>}
      {success && <div className="adm-alert success" role="status">{success}</div>}

      <div className="adm-toolbar">
        <div className="adm-tabs" role="tablist" aria-label="Filter by status">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={status === tab.key}
              className={`adm-tab${status === tab.key ? " is-active" : ""}`}
              onClick={() => setStatus(tab.key)}
            >
              {tab.label} ({counts[tab.key] ?? 0})
            </button>
          ))}
        </div>
        <input
          type="search"
          className="adm-input"
          style={{ maxWidth: 320 }}
          placeholder="Search name, email, message…"
          value={search}
          onChange={(e) => handleSearchChange(e.target.value)}
          aria-label="Search contact queries"
        />
      </div>

      {loading ? (
        <div className="adm-card">
          <p className="adm-login-sub">Loading contact queries…</p>
        </div>
      ) : (
        <div className="adm-inbox">
          <div className="adm-inbox-list" role="listbox" aria-label="Contact queries">
            {queries.length === 0 ? (
              <div className="adm-card" style={{ textAlign: "center", color: "var(--adm-muted)" }}>
                No queries in this view yet.
              </div>
            ) : (
              queries.map((query) => (
                <button
                  key={query.id}
                  type="button"
                  role="option"
                  aria-selected={selectedId === query.id}
                  className={`adm-inbox-item${selectedId === query.id ? " is-selected" : ""}`}
                  onClick={() => selectQuery(query)}
                >
                  <span className="adm-inbox-item-top">
                    <strong>{query.fullName}</strong>
                    <span className={`adm-badge ${query.status}`}>{query.status}</span>
                  </span>
                  <span style={{ fontSize: 0.82, color: "var(--adm-muted)" }}>
                    {query.email} · {formatDate(query.createdAt)}
                  </span>
                  <span className="adm-inbox-snippet">{query.message}</span>
                  {query.adminReply && (
                    <span className="adm-badge pink" style={{ justifySelf: "start" }}>Replied</span>
                  )}
                </button>
              ))
            )}
          </div>

          <section className="adm-card" aria-live="polite">
            {!selected ? (
              <p className="adm-login-sub" style={{ textAlign: "center", padding: "30px 0" }}>
                Select a query from the list to view and reply.
              </p>
            ) : (
              <>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center", marginBottom: 4 }}>
                  <h2 style={{ marginRight: "auto" }}>{selected.fullName}</h2>
                  <span className={`adm-badge ${selected.status}`}>{selected.status}</span>
                  {selected.adminReply && <span className="adm-badge pink">Replied</span>}
                </div>
                <p style={{ fontSize: 0.88, color: "var(--adm-muted)", marginBottom: 16 }}>
                  @{selected.username || "—"} ·{" "}
                  <a href={`mailto:${selected.email}`}>{selected.email}</a> ·{" "}
                  {formatDate(selected.createdAt)}
                </p>

                <div
                  style={{
                    background: "var(--adm-soft)",
                    border: "1px solid var(--adm-border)",
                    borderRadius: 14,
                    padding: 16,
                    whiteSpace: "pre-wrap",
                    lineHeight: 1.6,
                    marginBottom: 20,
                  }}
                >
                  {selected.message}
                </div>

                {selected.adminReply && (
                  <div style={{ marginBottom: 20 }}>
                    <h3 style={{ fontSize: 0.92, marginBottom: 8 }}>Previous reply</h3>
                    <div
                      style={{
                        background: "var(--adm-green-bg)",
                        border: "1px solid #bee8ce",
                        borderRadius: 14,
                        padding: 16,
                        whiteSpace: "pre-wrap",
                        lineHeight: 1.6,
                      }}
                    >
                      {selected.adminReply}
                    </div>
                    <p style={{ fontSize: 0.78, color: "var(--adm-muted)", marginTop: 8 }}>
                      By {selected.repliedBy || "admin"} on {formatDate(selected.repliedAt)}
                      {selected.replyDelivery === "resend" && " · delivered by email"}
                      {selected.replyDelivery === "saved_only" && " · saved only (email not configured)"}
                    </p>
                  </div>
                )}

                <form onSubmit={handleReply}>
                  <div className="adm-field">
                    <label htmlFor="reply">{selected.adminReply ? "Send a follow-up reply" : "Reply to this query"}</label>
                    <textarea
                      id="reply"
                      className="adm-textarea"
                      rows={5}
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="Write your reply… (sent by email when Resend is configured)"
                      maxLength={5000}
                    />
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 14 }}>
                    <button type="submit" className="adm-btn pri" disabled={busy || !replyText.trim()}>
                      {busy ? "Working…" : "Send Reply"}
                    </button>
                    {selected.status !== "read" && (
                      <button type="button" className="adm-btn sec" disabled={busy}
                        onClick={() => patchQuery(selected.id, { status: "read" }, "Marked as read.")}>
                        Mark as Read
                      </button>
                    )}
                    {selected.status === "read" && (
                      <button type="button" className="adm-btn sec" disabled={busy}
                        onClick={() => patchQuery(selected.id, { status: "unread" }, "Marked as unread.")}>
                        Mark as Unread
                      </button>
                    )}
                    {selected.status !== "archived" ? (
                      <button type="button" className="adm-btn sec" disabled={busy}
                        onClick={() => patchQuery(selected.id, { status: "archived" }, "Query archived.")}>
                        Archive
                      </button>
                    ) : (
                      <button type="button" className="adm-btn sec" disabled={busy}
                        onClick={() => patchQuery(selected.id, { status: "read" }, "Query restored.")}>
                        Restore
                      </button>
                    )}
                    <button type="button" className="adm-btn danger" disabled={busy}
                      onClick={() => handleDelete(selected)} style={{ marginLeft: "auto" }}>
                      Delete
                    </button>
                  </div>
                </form>
              </>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
