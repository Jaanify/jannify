import fs from "node:fs";
import path from "node:path";
import { getDb } from "./db";
import { hashPassword, ROLES } from "./auth";
import { defaultSiteContent, siteContentKeys } from "./site-content-defaults";
import { slugifyText } from "./blog-utils";

function safeJsonParse(raw, fallback) {
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function mapBlogRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    description: row.description,
    category: row.category,
    tags: safeJsonParse(row.tags_json, []),
    author: row.author_key,
    authorName: row.author_name,
    authorRole: row.author_role,
    authorInitials: row.author_initials,
    date: row.published_date,
    readTime: row.read_time,
    image: row.image,
    imageAlt: row.image_alt,
    featured: Boolean(row.featured),
    popular: Boolean(row.popular),
    status: row.status,
    seoTitle: row.seo_title,
    seoDescription: row.seo_description,
    intro: row.intro,
    sections: safeJsonParse(row.sections_json, []),
    views: row.views,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function computeInitials(name) {
  const parts = String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "JN";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function getPublishedBlogs() {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT * FROM blogs WHERE status = 'published' ORDER BY featured DESC, published_date DESC, id DESC`,
    )
    .all();
  return rows.map(mapBlogRow);
}

export function getPublishedBlogBySlug(slug) {
  const db = getDb();
  const row = db
    .prepare(`SELECT * FROM blogs WHERE slug = ? AND status = 'published'`)
    .get(slug);
  return mapBlogRow(row);
}

export function getRelatedPublishedBlogs(post, count = 3) {
  const posts = getPublishedBlogs();
  const sameCategory = posts.filter(
    (candidate) =>
      candidate.slug !== post.slug && candidate.category === post.category,
  );
  const remaining = posts.filter(
    (candidate) =>
      candidate.slug !== post.slug && candidate.category !== post.category,
  );
  return [...sameCategory, ...remaining].slice(0, count);
}

export function getAllBlogsForAdmin() {
  const db = getDb();
  const rows = db
    .prepare(`SELECT * FROM blogs ORDER BY published_date DESC, id DESC`)
    .all();
  return rows.map(mapBlogRow);
}

export function getBlogByIdForAdmin(id) {
  const db = getDb();
  const row = db.prepare(`SELECT * FROM blogs WHERE id = ?`).get(Number(id));
  return mapBlogRow(row);
}

export function createBlog(input) {
  const db = getDb();
  const now = new Date().toISOString();

  const title = String(input.title || "").trim();
  if (!title) {
    throw new Error("Blog title is required.");
  }

  let slug = slugifyText(input.slug || title);
  if (!slug) {
    slug = `post-${Date.now()}`;
  }

  const existing = db.prepare("SELECT id FROM blogs WHERE slug = ?").get(slug);
  if (existing) {
    slug = `${slug}-${Date.now().toString().slice(-4)}`;
  }

  const authorName = String(input.authorName || "Maya Raza").trim();
  const authorRole = String(input.authorRole || "Editorial contributor").trim();
  const authorInitials = String(
    input.authorInitials || computeInitials(authorName),
  )
    .trim()
    .slice(0, 4)
    .toUpperCase();
  const authorKey = slugifyText(input.author || authorName) || "editor";

  const tags = Array.isArray(input.tags)
    ? input.tags.map((tag) => String(tag).trim()).filter(Boolean)
    : String(input.tags || "")
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean);

  const sections = Array.isArray(input.sections) ? input.sections : [];
  const description = String(input.description || "").trim();
  const status = input.status === "draft" ? "draft" : "published";

  if (input.featured) {
    db.prepare("UPDATE blogs SET featured = 0 WHERE featured = 1").run();
  }

  const result = db
    .prepare(`
      INSERT INTO blogs (
        slug, title, description, category, tags_json,
        author_key, author_name, author_role, author_initials,
        published_date, read_time, image, image_alt,
        featured, popular, status, seo_title, seo_description,
        intro, sections_json, views, created_at, updated_at
      ) VALUES (
        ?, ?, ?, ?, ?,
        ?, ?, ?, ?,
        ?, ?, ?, ?,
        ?, ?, ?, ?, ?,
        ?, ?, 0, ?, ?
      )
    `)
    .run(
      slug,
      title,
      description,
      String(input.category || "Relationships").trim(),
      JSON.stringify(tags),
      authorKey,
      authorName,
      authorRole,
      authorInitials,
      String(input.date || now.slice(0, 10)).trim(),
      Math.max(1, Number(input.readTime) || 5),
      String(input.image || "small-ways-to-stay-close.svg").trim(),
      String(input.imageAlt || title).trim(),
      input.featured ? 1 : 0,
      input.popular ? 1 : 0,
      status,
      String(input.seoTitle || `${title} | Jaanify`).trim(),
      String(input.seoDescription || description).trim(),
      String(input.intro || description).trim(),
      JSON.stringify(sections),
      now,
      now,
    );

  return getBlogByIdForAdmin(result.lastInsertRowid);
}

export function updateBlog(id, input) {
  const db = getDb();
  const existing = getBlogByIdForAdmin(id);
  if (!existing) {
    throw new Error("Blog post not found.");
  }

  const now = new Date().toISOString();
  const title =
    input.title !== undefined ? String(input.title).trim() : existing.title;
  if (!title) {
    throw new Error("Blog title cannot be empty.");
  }

  let slug =
    input.slug !== undefined ? slugifyText(input.slug) : existing.slug;
  if (!slug) slug = existing.slug;

  const conflict = db
    .prepare("SELECT id FROM blogs WHERE slug = ? AND id != ?")
    .get(slug, existing.id);
  if (conflict) {
    throw new Error("Another blog post already uses that slug.");
  }

  const authorName =
    input.authorName !== undefined
      ? String(input.authorName).trim()
      : existing.authorName;
  const authorRole =
    input.authorRole !== undefined
      ? String(input.authorRole).trim()
      : existing.authorRole;
  const authorInitials =
    input.authorInitials !== undefined
      ? String(input.authorInitials).trim().slice(0, 4).toUpperCase()
      : computeInitials(authorName);
  const authorKey =
    input.author !== undefined
      ? slugifyText(input.author) || existing.author
      : existing.author;

  const tags =
    input.tags !== undefined
      ? Array.isArray(input.tags)
        ? input.tags.map((tag) => String(tag).trim()).filter(Boolean)
        : String(input.tags)
            .split(",")
            .map((tag) => tag.trim())
            .filter(Boolean)
      : existing.tags;

  const featured =
    input.featured !== undefined ? Boolean(input.featured) : existing.featured;
  if (featured) {
    db.prepare("UPDATE blogs SET featured = 0 WHERE id != ?").run(existing.id);
  }

  const description =
    input.description !== undefined
      ? String(input.description).trim()
      : existing.description;

  const status =
    input.status !== undefined
      ? input.status === "draft"
        ? "draft"
        : "published"
      : existing.status;

  db.prepare(`
    UPDATE blogs SET
      slug = ?,
      title = ?,
      description = ?,
      category = ?,
      tags_json = ?,
      author_key = ?,
      author_name = ?,
      author_role = ?,
      author_initials = ?,
      published_date = ?,
      read_time = ?,
      image = ?,
      image_alt = ?,
      featured = ?,
      popular = ?,
      status = ?,
      seo_title = ?,
      seo_description = ?,
      intro = ?,
      sections_json = ?,
      updated_at = ?
    WHERE id = ?
  `).run(
    slug,
    title,
    description,
    input.category !== undefined
      ? String(input.category).trim()
      : existing.category,
    JSON.stringify(tags),
    authorKey,
    authorName,
    authorRole,
    authorInitials,
    input.date !== undefined ? String(input.date).trim() : existing.date,
    input.readTime !== undefined
      ? Math.max(1, Number(input.readTime) || 5)
      : existing.readTime,
    input.image !== undefined ? String(input.image).trim() : existing.image,
    input.imageAlt !== undefined
      ? String(input.imageAlt).trim()
      : existing.imageAlt,
    featured ? 1 : 0,
    input.popular !== undefined ? (input.popular ? 1 : 0) : existing.popular ? 1 : 0,
    status,
    input.seoTitle !== undefined
      ? String(input.seoTitle).trim()
      : existing.seoTitle,
    input.seoDescription !== undefined
      ? String(input.seoDescription).trim()
      : existing.seoDescription,
    input.intro !== undefined ? String(input.intro).trim() : existing.intro,
    JSON.stringify(
      Array.isArray(input.sections) ? input.sections : existing.sections,
    ),
    now,
    existing.id,
  );

  return getBlogByIdForAdmin(existing.id);
}

export function deleteBlog(id) {
  const db = getDb();
  const result = db.prepare("DELETE FROM blogs WHERE id = ?").run(Number(id));
  return result.changes > 0;
}

export function getAvailableBlogImages() {
  const result = [];
  const builtInDir = path.join(process.cwd(), "public", "images", "blog");
  if (fs.existsSync(builtInDir)) {
    for (const file of fs.readdirSync(builtInDir)) {
      if (/\.(svg|png|jpe?g|webp|gif)$/i.test(file)) {
        result.push({ label: file, value: file, url: `/images/blog/${file}` });
      }
    }
  }
  const uploadsDir = path.join(process.cwd(), "public", "uploads", "blog");
  if (fs.existsSync(uploadsDir)) {
    for (const file of fs.readdirSync(uploadsDir)) {
      if (/\.(svg|png|jpe?g|webp|gif)$/i.test(file)) {
        result.push({
          label: `Uploaded: ${file}`,
          value: `/uploads/blog/${file}`,
          url: `/uploads/blog/${file}`,
        });
      }
    }
  }
  return result;
}

// ---------- Contact Queries ----------

function mapContactRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    username: row.username,
    fullName: row.full_name,
    email: row.email,
    message: row.message,
    status: row.status,
    adminReply: row.admin_reply,
    repliedAt: row.replied_at,
    repliedBy: row.replied_by,
    replyDelivery: row.reply_delivery,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function createContactQuery({ username, fullName, email, message }) {
  const db = getDb();
  const now = new Date().toISOString();
  const result = db
    .prepare(`
      INSERT INTO contact_queries (
        username, full_name, email, message, status, created_at, updated_at
      ) VALUES (?, ?, ?, ?, 'unread', ?, ?)
    `)
    .run(username, fullName, email, message, now, now);

  return getContactQueryById(result.lastInsertRowid);
}

export function listContactQueries({ status = "all", search = "" } = {}) {
  const db = getDb();
  const clauses = [];
  const params = [];

  if (status && status !== "all") {
    clauses.push("status = ?");
    params.push(status);
  }
  const normalizedSearch = String(search || "").trim().toLowerCase();
  if (normalizedSearch) {
    clauses.push(
      "(LOWER(full_name) LIKE ? OR LOWER(username) LIKE ? OR LOWER(email) LIKE ? OR LOWER(message) LIKE ?)",
    );
    const term = `%${normalizedSearch}%`;
    params.push(term, term, term, term);
  }

  const whereSql = clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "";
  const rows = db
    .prepare(`SELECT * FROM contact_queries ${whereSql} ORDER BY created_at DESC, id DESC`)
    .all(...params);
  return rows.map(mapContactRow);
}

export function getContactQueryById(id) {
  const db = getDb();
  const row = db
    .prepare("SELECT * FROM contact_queries WHERE id = ?")
    .get(Number(id));
  return mapContactRow(row);
}

export function updateContactQuery(id, patch) {
  const db = getDb();
  const existing = getContactQueryById(id);
  if (!existing) return null;

  const now = new Date().toISOString();
  const allowedStatuses = new Set(["unread", "read", "archived"]);
  const nextStatus =
    patch.status && allowedStatuses.has(patch.status)
      ? patch.status
      : existing.status;

  const nextReply =
    patch.adminReply !== undefined ? patch.adminReply : existing.adminReply;
  const nextRepliedAt =
    patch.repliedAt !== undefined ? patch.repliedAt : existing.repliedAt;
  const nextRepliedBy =
    patch.repliedBy !== undefined ? patch.repliedBy : existing.repliedBy;
  const nextReplyDelivery =
    patch.replyDelivery !== undefined
      ? patch.replyDelivery
      : existing.replyDelivery;

  db.prepare(`
    UPDATE contact_queries SET
      status = ?,
      admin_reply = ?,
      replied_at = ?,
      replied_by = ?,
      reply_delivery = ?,
      updated_at = ?
    WHERE id = ?
  `).run(
    nextStatus,
    nextReply,
    nextRepliedAt,
    nextRepliedBy,
    nextReplyDelivery,
    now,
    existing.id,
  );

  return getContactQueryById(existing.id);
}

export function deleteContactQuery(id) {
  const db = getDb();
  const result = db
    .prepare("DELETE FROM contact_queries WHERE id = ?")
    .run(Number(id));
  return result.changes > 0;
}

// ---------- Website Content ----------

export function getAllSiteContent() {
  const db = getDb();
  const rows = db.prepare("SELECT key, value_json FROM site_content").all();
  const merged = {};
  for (const key of siteContentKeys) {
    merged[key] = structuredClone(defaultSiteContent[key]);
  }
  for (const row of rows) {
    if (siteContentKeys.includes(row.key)) {
      const parsed = safeJsonParse(row.value_json, null);
      if (parsed && typeof parsed === "object") {
        merged[row.key] = { ...merged[row.key], ...parsed };
      }
    }
  }
  return merged;
}

export function updateSiteContentSection(key, value, updatedBy) {
  if (!siteContentKeys.includes(key)) {
    throw new Error(`Unknown content section: ${key}`);
  }
  if (!value || typeof value !== "object") {
    throw new Error("Invalid content payload.");
  }

  const db = getDb();
  const now = new Date().toISOString();
  const sanitized = { ...defaultSiteContent[key], ...value };

  db.prepare(`
    INSERT INTO site_content (key, value_json, updated_at, updated_by)
    VALUES (?, ?, ?, ?)
    ON CONFLICT(key) DO UPDATE SET
      value_json = excluded.value_json,
      updated_at = excluded.updated_at,
      updated_by = excluded.updated_by
  `).run(key, JSON.stringify(sanitized), now, updatedBy || "admin");

  return sanitized;
}

// ---------- Analytics ----------

export function trackAnalyticsEvent({ eventType, path: pagePath, slug, visitorId }) {
  const db = getDb();
  const now = new Date().toISOString();
  const cleanType = eventType === "blog_view" ? "blog_view" : "page_view";
  const cleanPath = String(pagePath || "/").slice(0, 300);
  const cleanVisitor = String(visitorId || "anon").slice(0, 120);
  const cleanSlug = slug ? String(slug).slice(0, 160) : null;

  db.prepare(`
    INSERT INTO analytics_events (event_type, path, slug, visitor_id, created_at)
    VALUES (?, ?, ?, ?, ?)
  `).run(cleanType, cleanPath, cleanSlug, cleanVisitor, now);

  if (cleanType === "blog_view" && cleanSlug) {
    db.prepare(`UPDATE blogs SET views = views + 1 WHERE slug = ?`).run(cleanSlug);
  }
}

export function getDashboardAnalytics() {
  const db = getDb();

  const totalPageViews = db
    .prepare(`SELECT COUNT(*) AS count FROM analytics_events WHERE event_type = 'page_view'`)
    .get().count;

  const uniqueVisitors = db
    .prepare(`SELECT COUNT(DISTINCT visitor_id) AS count FROM analytics_events`)
    .get().count;

  const totalBlogViewsRow = db
    .prepare(`SELECT COALESCE(SUM(views), 0) AS total FROM blogs`)
    .get();

  const blogStats = db
    .prepare(`
      SELECT
        COUNT(*) AS total,
        SUM(CASE WHEN status = 'published' THEN 1 ELSE 0 END) AS published,
        SUM(CASE WHEN status = 'draft' THEN 1 ELSE 0 END) AS drafts
      FROM blogs
    `)
    .get();

  const contactStats = db
    .prepare(`
      SELECT
        COUNT(*) AS total,
        SUM(CASE WHEN status = 'unread' THEN 1 ELSE 0 END) AS unread,
        SUM(CASE WHEN status = 'read' THEN 1 ELSE 0 END) AS read,
        SUM(CASE WHEN status = 'archived' THEN 1 ELSE 0 END) AS archived,
        SUM(CASE WHEN admin_reply IS NOT NULL AND admin_reply != '' THEN 1 ELSE 0 END) AS replied
      FROM contact_queries
    `)
    .get();

  // Last 7 days daily traffic series (UTC date)
  const days = [];
  const today = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(
      Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() - i),
    );
    days.push(d.toISOString().slice(0, 10));
  }

  const startDay = `${days[0]}T00:00:00.000Z`;
  const dailyRows = db
    .prepare(`
      SELECT
        SUBSTR(created_at, 1, 10) AS day,
        SUM(CASE WHEN event_type = 'page_view' THEN 1 ELSE 0 END) AS pageViews,
        SUM(CASE WHEN event_type = 'blog_view' THEN 1 ELSE 0 END) AS blogViews,
        COUNT(DISTINCT visitor_id) AS visitors
      FROM analytics_events
      WHERE created_at >= ?
      GROUP BY SUBSTR(created_at, 1, 10)
    `)
    .all(startDay);

  const dailyMap = new Map(dailyRows.map((r) => [r.day, r]));
  const dailySeries = days.map((day) => {
    const entry = dailyMap.get(day);
    return {
      day,
      label: new Intl.DateTimeFormat("en", {
        month: "short",
        day: "numeric",
        timeZone: "UTC",
      }).format(new Date(`${day}T00:00:00Z`)),
      pageViews: entry?.pageViews || 0,
      blogViews: entry?.blogViews || 0,
      visitors: entry?.visitors || 0,
    };
  });

  const topBlogs = db
    .prepare(`
      SELECT id, slug, title, category, views, status, published_date
      FROM blogs
      ORDER BY views DESC, published_date DESC
      LIMIT 5
    `)
    .all();

  const recentQueries = db
    .prepare(`
      SELECT id, full_name, email, message, status, created_at
      FROM contact_queries
      ORDER BY created_at DESC, id DESC
      LIMIT 5
    `)
    .all()
    .map((r) => ({
      id: r.id,
      fullName: r.full_name,
      email: r.email,
      message: r.message,
      status: r.status,
      createdAt: r.created_at,
    }));

  return {
    summary: {
      uniqueVisitors: uniqueVisitors || 0,
      totalPageViews: totalPageViews || 0,
      totalBlogViews: totalBlogViewsRow?.total || 0,
      publishedBlogs: blogStats?.published || 0,
      draftBlogs: blogStats?.drafts || 0,
      totalBlogs: blogStats?.total || 0,
      totalContacts: contactStats?.total || 0,
      unreadContacts: contactStats?.unread || 0,
      repliedContacts: contactStats?.replied || 0,
      archivedContacts: contactStats?.archived || 0,
    },
    dailySeries,
    topBlogs,
    recentQueries,
  };
}

// ---------- Admin Users & Security ----------

export function listAdminUsers() {
  const db = getDb();
  return db
    .prepare(`
      SELECT id, name, email, role, is_active, last_login_at, created_at
      FROM admin_users
      ORDER BY id ASC
    `)
    .all()
    .map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      isActive: Boolean(u.is_active),
      lastLoginAt: u.last_login_at,
      createdAt: u.created_at,
    }));
}

export function createAdminUser({ name, email, password, role }) {
  const db = getDb();
  const cleanName = String(name || "").trim();
  const cleanEmail = String(email || "").trim().toLowerCase();
  const cleanPassword = String(password || "");
  const validRoles = Object.values(ROLES);

  if (!cleanName || !cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    throw new Error("Valid name and email are required.");
  }
  if (cleanPassword.length < 8) {
    throw new Error("Password must be at least 8 characters.");
  }
  if (!validRoles.includes(role)) {
    throw new Error("Invalid role selected.");
  }

  const existing = db
    .prepare("SELECT id FROM admin_users WHERE email = ?")
    .get(cleanEmail);
  if (existing) {
    throw new Error("An admin account with this email already exists.");
  }

  const now = new Date().toISOString();
  const result = db
    .prepare(`
      INSERT INTO admin_users (name, email, password_hash, role, is_active, created_at)
      VALUES (?, ?, ?, ?, 1, ?)
    `)
    .run(cleanName, cleanEmail, hashPassword(cleanPassword), role, now);

  return listAdminUsers().find((u) => u.id === Number(result.lastInsertRowid));
}

export function updateAdminUser(id, patch, actorId) {
  const db = getDb();
  const target = db
    .prepare("SELECT * FROM admin_users WHERE id = ?")
    .get(Number(id));
  if (!target) {
    throw new Error("Admin user not found.");
  }

  const validRoles = Object.values(ROLES);
  const nextRole =
    patch.role !== undefined && validRoles.includes(patch.role)
      ? patch.role
      : target.role;
  const nextActive =
    patch.isActive !== undefined ? (patch.isActive ? 1 : 0) : target.is_active;

  if (target.id === actorId && (!nextActive || nextRole !== target.role)) {
    throw new Error("You cannot deactivate or demote your own active account.");
  }

  if (
    target.role === ROLES.SUPER_ADMIN &&
    (nextRole !== ROLES.SUPER_ADMIN || !nextActive)
  ) {
    const activeSuperAdmins = db
      .prepare(
        "SELECT COUNT(*) AS count FROM admin_users WHERE role = 'super_admin' AND is_active = 1 AND id != ?",
      )
      .get(target.id).count;
    if (activeSuperAdmins === 0) {
      throw new Error("At least one active Super Admin is required.");
    }
  }

  db.prepare(`
    UPDATE admin_users SET
      name = ?,
      role = ?,
      is_active = ?
    WHERE id = ?
  `).run(
    patch.name !== undefined ? String(patch.name).trim() || target.name : target.name,
    nextRole,
    nextActive,
    target.id,
  );

  if (patch.password && String(patch.password).length >= 8) {
    db.prepare("UPDATE admin_users SET password_hash = ? WHERE id = ?").run(
      hashPassword(String(patch.password)),
      target.id,
    );
  }

  if (!nextActive) {
    db.prepare("DELETE FROM admin_sessions WHERE user_id = ?").run(target.id);
  }

  return listAdminUsers().find((u) => u.id === target.id);
}

export function deleteAdminUser(id, actorId) {
  const db = getDb();
  const target = db
    .prepare("SELECT * FROM admin_users WHERE id = ?")
    .get(Number(id));
  if (!target) {
    throw new Error("Admin user not found.");
  }
  if (target.id === actorId) {
    throw new Error("You cannot delete your own account.");
  }
  if (target.role === ROLES.SUPER_ADMIN) {
    const otherSuper = db
      .prepare(
        "SELECT COUNT(*) AS count FROM admin_users WHERE role = 'super_admin' AND is_active = 1 AND id != ?",
      )
      .get(target.id).count;
    if (otherSuper === 0) {
      throw new Error("Cannot delete the last active Super Admin.");
    }
  }
  db.prepare("DELETE FROM admin_users WHERE id = ?").run(target.id);
  return true;
}
