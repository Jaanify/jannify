"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { resolveBlogImageSrc } from "../../lib/blog-utils";

const KPI_ITEMS = [
  { key: "uniqueVisitors", label: "Unique Visitors", accent: "adm-green" },
  { key: "totalPageViews", label: "Total Page Views", accent: "adm-pink" },
  { key: "totalBlogViews", label: "Blog Views", accent: "adm-amber" },
  { key: "publishedBlogs", label: "Published Blogs", accent: "adm-pink-deep" },
];

const ROLE_LABELS = {
  super_admin: "Super Admin",
  editor: "Content Editor",
  support: "Support Agent",
};

export default function AdminDashboardPage({ admin }) {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchAnalytics() {
      try {
        const res = await fetch("/api/admin/analytics");
        if (!res.ok) throw new Error("Failed to load analytics");
        const data = await res.json();
        setAnalytics(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchAnalytics();
  }, []);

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

  if (error) {
    return (
      <div className="adm-card" style={{ maxWidth: 600, margin: "0 auto" }}>
        <div className="adm-alert error">Failed to load dashboard: {error}</div>
      </div>
    );
  }

  const summary = analytics?.summary || {};
  const dailySeries = analytics?.dailySeries || [];
  const topBlogs = analytics?.topBlogs || [];
  const recentQueries = analytics?.recentQueries || [];

  const maxViews = Math.max(...dailySeries.map((d) => d.pageViews + d.blogViews), 1);
  const maxVisitors = Math.max(...dailySeries.map((d) => d.visitors), 1);

  return (
    <div className="adm-main">
      <header className="adm-page-head">
        <div>
          <h1>Dashboard</h1>
          <p>Overview of your Jaanify website performance.</p>
        </div>
        <Link className="adm-btn pri" href="/x7-management/blogs/new">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 5v14M5 12h14" />
          </svg>
          New Blog Post
        </Link>
      </header>

      {error && <div className="adm-alert error">{error}</div>}

      <div className="adm-kpi-grid">
        {KPI_ITEMS.map((item) => (
          <div key={item.key} className="adm-kpi">
            <div className="adm-kpi-label">
              <span>{item.label}</span>
              <span className={`adm-dot ${item.accent}`} />
            </div>
            <div className="adm-kpi-val">{summary[item.key]?.toLocaleString() || 0}</div>
            <div className="adm-kpi-sub">
              {item.key === "publishedBlogs" && (
                <>
                  {summary.draftBlogs || 0} drafts
                </>
              )}
              {item.key === "totalBlogViews" && (
                <>
                  {summary.totalBlogs || 0} total posts
                </>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="adm-two-col">
        <section className="adm-card">
          <h2 style={{ marginBottom: 16 }}>Traffic (Last 7 Days)</h2>
          <div className="adm-chart" role="img" aria-label="Daily traffic chart">
            {dailySeries.map((day) => (
              <div key={day.day} className="adm-chart-col">
                <div className="adm-chart-bars" style={{ height: "100%" }}>
                  <div
                    className="adm-bar views"
                    style={{
                      height: `${((day.pageViews + day.blogViews) / maxViews) * 100}%`,
                    }}
                    title={`${day.label}: ${day.pageViews + day.blogViews} views`}
                  />
                </div>
                <div className="adm-chart-day">{day.label}</div>
              </div>
            ))}
          </div>
          <div className="adm-chart-legend">
            <span><span className="adm-dot views" /> Page + Blog Views</span>
            <span><span className="adm-dot" style={{ background: "var(--adm-green)" }} /> Visitors</span>
          </div>
        </section>

        <section className="adm-card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <h2>Contact Queries</h2>
            <Link className="adm-btn sec sm" href="/x7-management/contacts">View all</Link>
          </div>
          <div style={{ display: "grid", gap: 12 }}>
            <div className="adm-kpi" style={{ padding: 16, display: "flex", gap: 16, alignItems: "center" }}>
              <div className="adm-dot" style={{ background: "var(--adm-red)", width: 14, height: 14, borderRadius: 4 }} />
              <div>
                <div style={{ fontSize: 1.4, fontWeight: 800 }}>{summary.unreadContacts || 0}</div>
                <div style={{ fontSize: 0.8, color: "var(--adm-muted)" }}>Unread</div>
              </div>
              <div style={{ marginLeft: "auto" }}>
                <div style={{ fontSize: 1.4, fontWeight: 800 }}>{summary.repliedContacts || 0}</div>
                <div style={{ fontSize: 0.8, color: "var(--adm-green)" }}>Replied</div>
              </div>
            </div>
            {recentQueries.slice(0, 3).map((q) => (
              <div key={q.id} style={{ padding: "12px", border: "1px solid var(--adm-border)", borderRadius: 12, background: "var(--adm-surface)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                  <strong style={{ fontSize: 0.9 }}>{q.fullName}</strong>
                  <span className={`adm-badge ${q.status}`}>{q.status}</span>
                </div>
                <div style={{ fontSize: 0.82, color: "var(--adm-muted)", marginBottom: 4 }}>{q.email}</div>
                <div style={{ fontSize: 0.82, color: "var(--adm-ink)", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{q.message}</div>
                <div style={{ fontSize: 0.72, color: "var(--adm-muted)", marginTop: 8 }}>{new Date(q.createdAt).toLocaleDateString()}</div>
              </div>
            ))}
            {recentQueries.length === 0 && (
              <div style={{ textAlign: "center", color: "var(--adm-muted)", padding: 20 }}>
                No contact queries yet.
              </div>
            )}
          </div>
        </section>
      </div>

      <div className="adm-two-col">
        <section className="adm-card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <h2>Top Performing Blogs</h2>
            <Link className="adm-btn sec sm" href="/x7-management/blogs">View all</Link>
          </div>
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Blog Post</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th>Views</th>
                </tr>
              </thead>
              <tbody>
                {topBlogs.length > 0 ? (
                  topBlogs.map((blog) => (
                    <tr key={blog.id}>
                      <td>
                        <div className="adm-blog-cell">
                          <img
                            src={resolveBlogImageSrc(blog.image)}
                            alt={blog.title}
                            className="adm-blog-thumb"
                          />
                          <div>
                            <strong>{blog.title}</strong>
                            <div style={{ fontSize: 0.78, color: "var(--adm-muted)" }}>
                              {new Date(blog.published_date).toLocaleDateString()}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>{blog.category}</td>
                      <td><span className={`adm-badge ${blog.status}`}>{blog.status}</span></td>
                      <td style={{ fontWeight: 600 }}>{blog.views?.toLocaleString() || 0}</td>
                    </tr>
                  ))
                ) : (
                  <tr><td colSpan={4} style={{ textAlign: "center", color: "var(--adm-muted)", padding: 24 }}>No blog posts yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="adm-card">
          <h2 style={{ marginBottom: 16 }}>Quick Actions</h2>
          <div style={{ display: "grid", gap: 12 }}>
            <Link className="adm-btn pri" style={{ justifyContent: "flex-start" }} href="/x7-management/blogs/new">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 5v14M5 12h14" />
              </svg>
              Write New Blog Post
            </Link>
            <Link className="adm-btn sec" style={{ justifyContent: "flex-start" }} href="/x7-management/contacts">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <path d="m3 7 9 6 9-6" />
              </svg>
              View Contact Queries
            </Link>
            <Link className="adm-btn sec" style={{ justifyContent: "flex-start" }} href="/x7-management/content">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 20h9" />
                <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
              </svg>
              Edit Website Content
            </Link>
            <Link className="adm-btn sec" style={{ justifyContent: "flex-start" }} href="/x7-management/security">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z" />
                <path d="M9 12l2 2 4-4" />
              </svg>
              Manage Admin Users
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}