"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { resolveBlogImageSrc } from "../../../lib/blog-utils";

export default function AdminBlogsPage({ admin }) {
  const router = useRouter();
  const [blogs, setBlogs] = useState([]);
  const [availableImages, setAvailableImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const filteredBlogs = blogs.filter((blog) => {
    if (statusFilter !== "all" && blog.status !== statusFilter) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return [blog.title, blog.slug, blog.category, blog.authorName]
      .filter(Boolean)
      .some((v) => String(v).toLowerCase().includes(q));
  });

  useEffect(() => {
    async function fetchBlogs() {
      try {
        const res = await fetch("/api/admin/blogs");
        if (!res.ok) throw new Error("Failed to load blogs");
        const data = await res.json();
        setBlogs(data.blogs || []);
        setAvailableImages(data.availableImages || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchBlogs();
  }, []);

  async function handleDelete(id, slug) {
    if (!confirm(`Delete "${slug}"? This cannot be undone.`)) return;
    setDeletingId(id);
    try {
      const res = await fetch(`/api/admin/blogs/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete blog");
      setBlogs((prev) => prev.filter((b) => b.id !== id));
    } catch (err) {
      alert(err.message);
    } finally {
      setDeletingId(null);
    }
  }

  async function handleStatusChange(id, currentStatus) {
    const newStatus = currentStatus === "published" ? "draft" : "published";
    try {
      const res = await fetch(`/api/admin/blogs/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) throw new Error("Failed to update status");
      setBlogs((prev) =>
        prev.map((b) => (b.id === id ? { ...b, status: newStatus } : b))
      );
    } catch (err) {
      alert(err.message);
    }
  }

  if (loading) {
    return (
      <div className="adm-main" style={{ display: "grid", placeItems: "center", minHeight: "60vh" }}>
        <div className="adm-loader" style={{ width: 48, height: 48, borderRadius: "50%", border: "4px solid var(--adm-border)", borderTopColor: "var(--adm-pink)", animation: "spin 1s linear infinite" }} />
        <style jsx>{`
          @keyframes spin { to { transform: rotate(360deg); } }
        `}</style>
      </div>
    );
  }

  return (
    <div className="adm-main">
      <header className="adm-page-head">
        <div>
          <h1>Blog Management</h1>
          <p>Create, edit, publish, and manage all blog posts.</p>
        </div>
        <Link className="adm-btn pri" href="/x7-management/blogs/new">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 5v14M5 12h14" />
          </svg>
          New Blog Post
        </Link>
      </header>

      {error && <div className="adm-alert error">{error}</div>}

      <div className="adm-toolbar">
        <div className="adm-tabs" role="tablist" aria-label="Filter blogs by status">
          {[
            ["all", `All (${blogs.length})`],
            ["published", `Published (${blogs.filter((b) => b.status === "published").length})`],
            ["draft", `Drafts (${blogs.filter((b) => b.status === "draft").length})`],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={statusFilter === key}
              className={`adm-tab${statusFilter === key ? " is-active" : ""}`}
              onClick={() => setStatusFilter(key)}
            >
              {label}
            </button>
          ))}
        </div>
        <input
          type="search"
          className="adm-input"
          style={{ maxWidth: 320 }}
          placeholder="Search title, slug, category…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search blog posts"
        />
      </div>

      <div className="adm-card">
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr>
                <th>Blog Post</th>
                <th>Category</th>
                <th>Status</th>
                <th>Views</th>
                <th>Published</th>
                <th style={{ width: 160 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredBlogs.length > 0 ? (
                filteredBlogs.map((blog) => (
                  <tr key={blog.id}>
                    <td>
                      <div className="adm-blog-cell">
                        <img
                          src={resolveBlogImageSrc(blog.image)}
                          alt={blog.title}
                          className="adm-blog-thumb"
                        />
                        <div style={{ minWidth: 0 }}>
                          <strong style={{ display: "block", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                            {blog.title}
                          </strong>
                          <div style={{ fontSize: 0.78, color: "var(--adm-muted)" }}>
                            {blog.authorName} · {blog.readTime} min read
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>{blog.category}</td>
                    <td>
                      <span className={`adm-badge ${blog.status}`}>{blog.status}</span>
                    </td>
                    <td style={{ fontWeight: 600 }}>{blog.views?.toLocaleString() || 0}</td>
                    <td style={{ fontSize: 0.84, color: "var(--adm-muted)" }}>
                      {new Date(blog.date || blog.published_date).toLocaleDateString()}
                    </td>
                    <td>
                      <div className="adm-actions">
                        <Link
                          className="adm-btn sec sm"
                          href={`/x7-management/blogs/${blog.id}`}
                          style={{ minWidth: 80 }}
                        >
                          Edit
                        </Link>
                        <button
                          className="adm-btn sec sm"
                          onClick={() => handleStatusChange(blog.id, blog.status)}
                          style={{ minWidth: 80 }}
                          disabled={deletingId === blog.id}
                        >
                          {blog.status === "published" ? "Unpublish" : "Publish"}
                        </button>
                        <button
                          className="adm-btn danger sm"
                          onClick={() => handleDelete(blog.id, blog.slug)}
                          disabled={deletingId === blog.id}
                          style={{ minWidth: 80 }}
                        >
                          {deletingId === blog.id ? "…" : "Delete"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} style={{ textAlign: "center", color: "var(--adm-muted)", padding: 40 }}>
                    {blogs.length ? "No blog posts match this filter." : <>No blog posts yet. <Link href="/x7-management/blogs/new" className="adm-btn pri" style={{ marginLeft: 8 }}>Create one</Link></>}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}