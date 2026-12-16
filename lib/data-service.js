import fs from "node:fs";
import path from "node:path";
import { getSupabaseAdmin } from "./supabase-admin";
import { hashPassword, ROLES } from "./auth";
import { defaultSiteContent, siteContentKeys } from "./site-content-defaults";
import { slugifyText } from "./blog-utils";

function safeJsonParse(raw, fallback) {
  if (typeof raw !== "string") {
    // PostgREST already returns jsonb as parsed objects/arrays.
    return raw == null ? fallback : raw;
  }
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

function normalizeSection(section) {
  if (!section || typeof section !== "object") return null;
  if (Array.isArray(section.paragraphs) || section.heading) return section;
  // Legacy { type, content } shape is not stored in Supabase; ignore.
  return null;
}

async function getPublishedBlogsData() {
  const { data, error } = await getSupabaseAdmin()
    .from("blogs")
    .select("*")
    .eq("status", "published")
    .order("featured", { ascending: false })
    .order("published_date", { ascending: false })
    .order("id", { ascending: false });
  if (error) throw new Error(`Failed to load blogs: ${error.message}`);
  return (data || []).map(mapBlogRow);
}

export async function getPublishedBlogs() {
  return getPublishedBlogsData();
}

export async function getPublishedBlogBySlug(slug) {
  const { data, error } = await getSupabaseAdmin()
    .from("blogs")
    .select("*")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();
  if (error) throw new Error(`Failed to load blog: ${error.message}`);
  return mapBlogRow(data);
}

export async function getRelatedPublishedBlogs(post, count = 3) {
  const posts = await getPublishedBlogsData();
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

export async function getAllBlogsForAdmin() {
  const { data, error } = await getSupabaseAdmin()
    .from("blogs")
    .select("*")
    .order("published_date", { ascending: false })
    .order("id", { ascending: false });
  if (error) throw new Error(`Failed to load blogs: ${error.message}`);
  return (data || []).map(mapBlogRow);
}

export async function getBlogByIdForAdmin(id) {
  const { data, error } = await getSupabaseAdmin()
    .from("blogs")
    .select("*")
    .eq("id", Number(id))
    .maybeSingle();
  if (error) throw new Error(`Failed to load blog: ${error.message}`);
  return mapBlogRow(data);
}

export async function createBlog(input) {
  const supabase = getSupabaseAdmin();
  const now = new Date().toISOString();

  const title = String(input.title || "").trim();
  if (!title) throw new Error("Blog title is required.");

  let slug = slugifyText(input.slug || title);
  if (!slug) slug = `post-${Date.now()}`;

  const existing = await supabase
    .from("blogs")
    .select("id")
    .eq("slug", slug)
    .maybeSingle();
  if (existing.data) {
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
    await supabase.from("blogs").update({ featured: false }).eq("featured", true);
  }

  const { data, error } = await supabase
    .from("blogs")
    .insert({
      slug,
      title,
      description,
      category: String(input.category || "Relationships").trim(),
      tags_json: tags,
      author_key: authorKey,
      author_name: authorName,
      author_role: authorRole,
      author_initials: authorInitials,
      published_date: String(input.date || now.slice(0, 10)).trim(),
      read_time: Math.max(1, Number(input.readTime) || 5),
      image: String(input.image || "small-ways-to-stay-close.svg").trim(),
      image_alt: String(input.imageAlt || title).trim(),
      featured: Boolean(input.featured),
      popular: Boolean(input.popular),
      status,
      seo_title: String(input.seoTitle || `${title} | Jaanify`).trim(),
      seo_description: String(input.seoDescription || description).trim(),
      intro: String(input.intro || description).trim(),
      sections_json: sections,
      views: 0,
      created_at: now,
      updated_at: now,
    })
    .select()
    .single();

  if (error) throw new Error(`Could not create blog: ${error.message}`);
  return mapBlogRow(data);
}

export async function updateBlog(id, input) {
  const supabase = getSupabaseAdmin();
  const existing = await getBlogByIdForAdmin(id);
  if (!existing) throw new Error("Blog post not found.");

  const now = new Date().toISOString();
  const title =
    input.title !== undefined ? String(input.title).trim() : existing.title;
  if (!title) throw new Error("Blog title cannot be empty.");

  let slug =
    input.slug !== undefined ? slugifyText(input.slug) : existing.slug;
  if (!slug) slug = existing.slug;

  const conflict = await supabase
    .from("blogs")
    .select("id")
    .eq("slug", slug)
    .neq("id", existing.id)
    .maybeSingle();
  if (conflict.data) throw new Error("Another blog post already uses that slug.");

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
    await supabase.from("blogs").update({ featured: false }).neq("id", existing.id);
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

  const sections =
    input.sections !== undefined
      ? (Array.isArray(input.sections)
          ? input.sections.map(normalizeSection).filter(Boolean)
          : existing.sections)
      : existing.sections;

  const { data, error } = await supabase
    .from("blogs")
    .update({
      slug,
      title,
      description,
      category:
        input.category !== undefined
          ? String(input.category).trim()
          : existing.category,
      tags_json: tags,
      author_key: authorKey,
      author_name: authorName,
      author_role: authorRole,
      author_initials: authorInitials,
      published_date:
        input.date !== undefined ? String(input.date).trim() : existing.date,
      read_time:
        input.readTime !== undefined
          ? Math.max(1, Number(input.readTime) || 5)
          : existing.readTime,
      image: input.image !== undefined ? String(input.image).trim() : existing.image,
      image_alt:
        input.imageAlt !== undefined ? String(input.imageAlt).trim() : existing.imageAlt,
      featured: featured ? true : false,
      popular: input.popular !== undefined ? Boolean(input.popular) : existing.popular,
      status,
      seo_title:
        input.seoTitle !== undefined ? String(input.seoTitle).trim() : existing.seoTitle,
      seo_description:
        input.seoDescription !== undefined
          ? String(input.seoDescription).trim()
          : existing.seoDescription,
      intro:
        input.intro !== undefined ? String(input.intro).trim() : existing.intro,
      sections_json: sections,
      updated_at: now,
    })
    .eq("id", existing.id)
    .select()
    .single();

  if (error) throw new Error(`Could not update blog: ${error.message}`);
  return mapBlogRow(data);
}

export async function deleteBlog(id) {
  const { error } = await getSupabaseAdmin()
    .from("blogs")
    .delete()
    .eq("id", Number(id));
  if (error) throw new Error(`Could not delete blog: ${error.message}`);
  return true;
}

export async function getAvailableBlogImages() {
  const result = [];
  const supabase = getSupabaseAdmin();

  // Built-in SVG/PNG images live in the repo (public/images/blog).
  const builtInDir = path.join(process.cwd(), "public", "images", "blog");
  if (fs.existsSync(builtInDir)) {
    for (const file of fs.readdirSync(builtInDir)) {
      if (/\.(svg|png|jpe?g|webp|gif)$/i.test(file)) {
        result.push({ label: file, value: file, url: `/images/blog/${file}` });
      }
    }
  }

  // Previously uploaded local images.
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

  // Supabase Storage bucket listing (new uploads).
  try {
    const bucket = process.env.SUPABASE_STORAGE_BUCKET || "blog-images";
    const { data, error } = await supabase.storage.from(bucket).list("", {
      limit: 100,
      sortBy: { column: "name", order: "asc" },
    });
    if (!error && Array.isArray(data)) {
      for (const item of data) {
        if (!item.name || item.metadata?.size === 0) continue; // skip folders
        if (!/\.(svg|png|jpe?g|webp|gif)$/i.test(item.name)) continue;
        const { data: pub } = supabase.storage.from(bucket).getPublicUrl(item.name);
        result.push({
          label: `Storage: ${item.name}`,
          value: pub.publicUrl,
          url: pub.publicUrl,
        });
      }
    }
  } catch {
    // Storage not configured — skip.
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

export async function createContactQuery({ username, fullName, email, message }) {
  const now = new Date().toISOString();
  const { data, error } = await getSupabaseAdmin()
    .from("contact_queries")
    .insert({
      username,
      full_name: fullName,
      email,
      message,
      status: "unread",
      created_at: now,
      updated_at: now,
    })
    .select()
    .single();
  if (error) throw new Error(`Could not save contact query: ${error.message}`);
  return mapContactRow(data);
}

export async function listContactQueries({ status = "all", search = "" } = {}) {
  let query = getSupabaseAdmin().from("contact_queries").select("*");

  if (status && status !== "all") query = query.eq("status", status);
  const normalizedSearch = String(search || "").trim().toLowerCase();
  if (normalizedSearch) {
    const term = `%${normalizedSearch}%`;
    query = query.or(
      [
        `full_name.ilike.${term}`,
        `username.ilike.${term}`,
        `email.ilike.${term}`,
        `message.ilike.${term}`,
      ].join(","),
    );
  }

  const { data, error } = await query
    .order("created_at", { ascending: false })
    .order("id", { ascending: false });
  if (error) throw new Error(`Failed to load contacts: ${error.message}`);
  return (data || []).map(mapContactRow);
}

export async function getContactQueryById(id) {
  const { data, error } = await getSupabaseAdmin()
    .from("contact_queries")
    .select("*")
    .eq("id", Number(id))
    .maybeSingle();
  if (error) throw new Error(`Failed to load contact: ${error.message}`);
  return mapContactRow(data);
}

export async function updateContactQuery(id, patch) {
  const supabase = getSupabaseAdmin();
  const existing = await getContactQueryById(id);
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

  const { data, error } = await supabase
    .from("contact_queries")
    .update({
      status: nextStatus,
      admin_reply: nextReply,
      replied_at: nextRepliedAt,
      replied_by: nextRepliedBy,
      reply_delivery: nextReplyDelivery,
      updated_at: now,
    })
    .eq("id", existing.id)
    .select()
    .single();

  if (error) throw new Error(`Could not update contact: ${error.message}`);
  return mapContactRow(data);
}

export async function deleteContactQuery(id) {
  const { error } = await getSupabaseAdmin()
    .from("contact_queries")
    .delete()
    .eq("id", Number(id));
  if (error) throw new Error(`Could not delete contact: ${error.message}`);
  return true;
}

// ---------- Website Content ----------

export async function getAllSiteContent() {
  // During production builds, some pages may be prerendered before the build
  // environment has the server-only Supabase key (e.g. CI caches/partial builds).
  // Fall back to the bundled defaults so builds don't fail; the runtime path
  // below still throws loudly when Supabase is unavailable at request time.
  const isBuildPrerender =
    process.env.NEXT_PHASE === "phase-production-build" &&
    !process.env.SUPABASE_SECRET_KEY &&
    !process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (isBuildPrerender) {
    const fallback = {};
    for (const key of siteContentKeys) {
      fallback[key] = structuredClone(defaultSiteContent[key]);
    }
    return fallback;
  }

  const { data, error } = await getSupabaseAdmin()
    .from("site_content")
    .select("key, value_json");
  if (error) throw new Error(`Failed to load site content: ${error.message}`);

  const merged = {};
  for (const key of siteContentKeys) {
    merged[key] = structuredClone(defaultSiteContent[key]);
  }
  for (const row of data || []) {
    if (!siteContentKeys.includes(row.key)) continue;
    const parsed = safeJsonParse(row.value_json, null);
    if (parsed && typeof parsed === "object") {
      merged[row.key] = { ...merged[row.key], ...parsed };
    }
  }
  return merged;
}

export async function updateSiteContentSection(key, value, updatedBy) {
  if (!siteContentKeys.includes(key)) {
    throw new Error(`Unknown content section: ${key}`);
  }
  if (!value || typeof value !== "object") {
    throw new Error("Invalid content payload.");
  }

  const now = new Date().toISOString();
  const sanitized = { ...defaultSiteContent[key], ...value };

  const { data, error } = await getSupabaseAdmin()
    .from("site_content")
    .upsert(
      {
        key,
        value_json: sanitized,
        updated_at: now,
        updated_by: updatedBy || "admin",
      },
      { onConflict: "key" },
    )
    .select("value_json")
    .single();

  if (error) throw new Error(`Could not save content: ${error.message}`);
  return sanitized;
}

// ---------- Analytics ----------

export async function trackAnalyticsEvent({
  eventType,
  path: pagePath,
  slug,
  visitorId,
}) {
  const now = new Date().toISOString();
  const cleanType = eventType === "blog_view" ? "blog_view" : "page_view";
  const cleanPath = String(pagePath || "/").slice(0, 300);
  const cleanVisitor = String(visitorId || "anon").slice(0, 120);
  const cleanSlug = slug ? String(slug).slice(0, 160) : null;

  const supabase = getSupabaseAdmin();
  const { error } = await supabase
    .from("analytics_events")
    .insert({
      event_type: cleanType,
      path: cleanPath,
      slug: cleanSlug,
      visitor_id: cleanVisitor,
      created_at: now,
    });
  if (error) throw new Error(`Could not track event: ${error.message}`);

  if (cleanType === "blog_view" && cleanSlug) {
    const { data: blog } = await supabase
      .from("blogs")
      .select("views")
      .eq("slug", cleanSlug)
      .maybeSingle();
    if (blog) {
      await supabase
        .from("blogs")
        .update({ views: (blog.views || 0) + 1 })
        .eq("slug", cleanSlug);
    }
  }
}

export async function getDashboardAnalytics() {
  const supabase = getSupabaseAdmin();

  const { data: pageViews } = await supabase
    .from("analytics_events")
    .select("*", { count: "exact" })
    .eq("event_type", "page_view");
  const { data: allEvents } = await supabase
    .from("analytics_events")
    .select("visitor_id, event_type, created_at");
  const { data: blogStatsRows } = await supabase
    .from("blogs")
    .select("views, status");
  const { data: contactStatsRows } = await supabase
    .from("contact_queries")
    .select("status, admin_reply");

  const uniqueVisitors = new Set(
    (allEvents || []).map((e) => e.visitor_id),
  ).size;

  const totalBlogViews = (blogStatsRows || []).reduce(
    (sum, b) => sum + (b.views || 0),
    0,
  );
  const publishedBlogs = (blogStatsRows || []).filter(
    (b) => b.status === "published",
  ).length;
  const draftBlogs = (blogStatsRows || []).filter(
    (b) => b.status === "draft",
  ).length;

  const contactStats = (contactStatsRows || []);
  const replied = contactStats.filter(
    (c) => c.admin_reply && c.admin_reply !== "",
  ).length;

  // Last 7 days daily traffic series (UTC date)
  const days = [];
  const today = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(
      Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() - i),
    );
    days.push(d.toISOString().slice(0, 10));
  }
  const dailyMap = new Map();
  for (const e of allEvents || []) {
    const day = String(e.created_at || "").slice(0, 10);
    if (!day) continue;
    const entry = dailyMap.get(day) || {
      pageViews: 0,
      blogViews: 0,
      visitors: new Set(),
    };
    if (e.event_type === "page_view") entry.pageViews += 1;
    else entry.blogViews += 1;
    entry.visitors.add(e.visitor_id);
    dailyMap.set(day, entry);
  }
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
      visitors: entry?.visitors ? entry.visitors.size : 0,
    };
  });

  const { data: topBlogs } = await supabase
    .from("blogs")
    .select("id, slug, title, category, image, image_alt, views, status, published_date")
    .order("views", { ascending: false })
    .order("published_date", { ascending: false })
    .limit(5);

  const { data: recentQueries } = await supabase
    .from("contact_queries")
    .select("id, full_name, email, message, status, created_at")
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .limit(5);

  return {
    summary: {
      uniqueVisitors,
      totalPageViews: (pageViews || []).length,
      totalBlogViews,
      publishedBlogs,
      draftBlogs,
      totalBlogs: (blogStatsRows || []).length,
      totalContacts: contactStats.length,
      unreadContacts: contactStats.filter((c) => c.status === "unread").length,
      repliedContacts: replied,
      archivedContacts: contactStats.filter((c) => c.status === "archived").length,
    },
    dailySeries,
    topBlogs,
    recentQueries,
  };
}

// ---------- Admin Users & Security ----------

export async function listAdminUsers() {
  const { data, error } = await getSupabaseAdmin()
    .from("admin_users")
    .select("id, name, email, role, is_active, last_login_at, created_at")
    .order("id", { ascending: true });
  if (error) throw new Error(`Failed to load users: ${error.message}`);
  return (data || []).map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    isActive: Boolean(u.is_active),
    lastLoginAt: u.last_login_at,
    createdAt: u.created_at,
  }));
}

export async function createAdminUser({ name, email, password, role }) {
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

  const existing = await getSupabaseAdmin()
    .from("admin_users")
    .select("id")
    .eq("email", cleanEmail)
    .maybeSingle();
  if (existing.data) {
    throw new Error("An admin account with this email already exists.");
  }

  const now = new Date().toISOString();
  const { data, error } = await getSupabaseAdmin()
    .from("admin_users")
    .insert({
      name: cleanName,
      email: cleanEmail,
      password_hash: hashPassword(cleanPassword),
      role,
      is_active: true,
      created_at: now,
    })
    .select("id, name, email, role, is_active, last_login_at, created_at")
    .single();

  if (error) throw new Error(`Could not create user: ${error.message}`);
  return {
    id: data.id,
    name: data.name,
    email: data.email,
    role: data.role,
    isActive: Boolean(data.is_active),
    lastLoginAt: data.last_login_at,
    createdAt: data.created_at,
  };
}

export async function updateAdminUser(id, patch, actorId) {
  const supabase = getSupabaseAdmin();
  const { data: target, error: targetError } = await supabase
    .from("admin_users")
    .select("*")
    .eq("id", Number(id))
    .maybeSingle();
  if (targetError) throw new Error(`Failed to load user: ${targetError.message}`);
  if (!target) throw new Error("Admin user not found.");

  const validRoles = Object.values(ROLES);
  const nextRole =
    patch.role !== undefined && validRoles.includes(patch.role)
      ? patch.role
      : target.role;
  const nextActive =
    patch.isActive !== undefined ? Boolean(patch.isActive) : Boolean(target.is_active);

  if (Number(target.id) === Number(actorId) && (!nextActive || nextRole !== target.role)) {
    throw new Error("You cannot deactivate or demote your own active account.");
  }

  if (
    target.role === ROLES.SUPER_ADMIN &&
    (nextRole !== ROLES.SUPER_ADMIN || !nextActive)
  ) {
    const { data: others } = await supabase
      .from("admin_users")
      .select("id")
      .eq("role", ROLES.SUPER_ADMIN)
      .eq("is_active", true)
      .neq("id", target.id);
    if ((others || []).length === 0) {
      throw new Error("At least one active Super Admin is required.");
    }
  }

  const updates = {
    name:
      patch.name !== undefined
        ? String(patch.name).trim() || target.name
        : target.name,
    role: nextRole,
    is_active: nextActive ? true : false,
  };
  if (patch.password && String(patch.password).length >= 8) {
    updates.password_hash = hashPassword(String(patch.password));
  }

  const passwordChanged =
    patch.password !== undefined && String(patch.password).length >= 8;
  const credentialsChanged = passwordChanged || nextRole !== target.role;

  const { data, error } = await supabase
    .from("admin_users")
    .update(updates)
    .eq("id", target.id)
    .select("id, name, email, role, is_active, last_login_at, created_at")
    .single();
  if (error) throw new Error(`Could not update user: ${error.message}`);

  // Revoke sessions when credentials/role/active-state change so stolen
  // sessions cannot persist after a security-relevant update.
  if (!nextActive || passwordChanged || nextRole !== target.role) {
    await supabase.from("admin_sessions").delete().eq("user_id", target.id);
  }

  return {
    id: data.id,
    name: data.name,
    email: data.email,
    role: data.role,
    isActive: Boolean(data.is_active),
    lastLoginAt: data.last_login_at,
    createdAt: data.created_at,
  };
}

export async function deleteAdminUser(id, actorId) {
  const supabase = getSupabaseAdmin();
  const { data: target, error: targetError } = await supabase
    .from("admin_users")
    .select("*")
    .eq("id", Number(id))
    .maybeSingle();
  if (targetError) throw new Error(`Failed to load user: ${targetError.message}`);
  if (!target) throw new Error("Admin user not found.");
  if (Number(target.id) === Number(actorId)) {
    throw new Error("You cannot delete your own account.");
  }
  if (target.role === ROLES.SUPER_ADMIN) {
    const { data: others } = await supabase
      .from("admin_users")
      .select("id")
      .eq("role", ROLES.SUPER_ADMIN)
      .eq("is_active", true)
      .neq("id", target.id);
    if ((others || []).length === 0) {
      throw new Error("Cannot delete the last active Super Admin.");
    }
  }

  const { error } = await supabase.from("admin_users").delete().eq("id", target.id);
  if (error) throw new Error(`Could not delete user: ${error.message}`);
  return true;
}
