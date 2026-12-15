import crypto from "node:crypto";
import path from "node:path";
import fs from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { blogAuthors, blogPosts } from "../data/blogs";
import { defaultSiteContent } from "./site-content-defaults";

function resolveDbPath() {
  if (process.env.DATABASE_PATH) {
    return path.resolve(process.env.DATABASE_PATH);
  }
  return path.join(process.cwd(), "data", "jaanify.db");
}

function hashSeedPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

function createSchema(db) {
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS admin_users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('super_admin', 'editor', 'support')),
      is_active INTEGER NOT NULL DEFAULT 1,
      last_login_at TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS admin_sessions (
      id TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS blogs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      category TEXT NOT NULL,
      tags_json TEXT NOT NULL,
      author_key TEXT NOT NULL DEFAULT 'maya',
      author_name TEXT NOT NULL,
      author_role TEXT NOT NULL,
      author_initials TEXT NOT NULL,
      published_date TEXT NOT NULL,
      read_time INTEGER NOT NULL DEFAULT 5,
      image TEXT NOT NULL,
      image_alt TEXT NOT NULL,
      featured INTEGER NOT NULL DEFAULT 0,
      popular INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published')),
      seo_title TEXT NOT NULL,
      seo_description TEXT NOT NULL,
      intro TEXT NOT NULL,
      sections_json TEXT NOT NULL,
      views INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS contact_queries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL,
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'unread' CHECK (status IN ('unread', 'read', 'archived')),
      admin_reply TEXT,
      replied_at TEXT,
      replied_by TEXT,
      reply_delivery TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS site_content (
      key TEXT PRIMARY KEY,
      value_json TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      updated_by TEXT
    );

    CREATE TABLE IF NOT EXISTS analytics_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_type TEXT NOT NULL CHECK (event_type IN ('page_view', 'blog_view')),
      path TEXT NOT NULL,
      slug TEXT,
      visitor_id TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_blogs_status_date ON blogs(status, published_date DESC);
    CREATE INDEX IF NOT EXISTS idx_contacts_status_created ON contact_queries(status, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_analytics_created ON analytics_events(created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_analytics_type_slug ON analytics_events(event_type, slug);
  `);
}

function seedDatabase(db) {
  const now = new Date().toISOString();

  // Seed default super admin if no users exist yet
  const userCount = db.prepare("SELECT COUNT(*) AS count FROM admin_users").get().count;
  if (userCount === 0) {
    const adminEmail = (process.env.ADMIN_EMAIL || "admin@jaanify.com").trim().toLowerCase();
    let adminPassword = process.env.ADMIN_PASSWORD || "";
    if (!adminPassword || adminPassword === "change-me-strong-password" || adminPassword.length < 12) {
      // Never seed a known/default password. Generate a one-time bootstrap
      // password and print it to the server console (first deploy only).
      adminPassword = crypto.randomBytes(18).toString("base64url");
      console.warn(
        `[jaanify] ADMIN_PASSWORD missing/weak — generated one-time admin password for ${adminEmail}: ${adminPassword} (change it immediately after first login)`,
      );
    }
    const adminName = process.env.ADMIN_NAME || "Jaanify Super Admin";

    db.prepare(`
      INSERT INTO admin_users (name, email, password_hash, role, is_active, created_at)
      VALUES (?, ?, ?, 'super_admin', 1, ?)
    `).run(adminName, adminEmail, hashSeedPassword(adminPassword), now);
  }

  // Seed initial blogs from static data/blogs.js if blogs table is empty
  const blogCount = db.prepare("SELECT COUNT(*) AS count FROM blogs").get().count;
  if (blogCount === 0) {
    const insertBlog = db.prepare(`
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
        ?, ?, 'published', ?, ?,
        ?, ?, 0, ?, ?
      )
    `);

    const seedBlogsTx = db.prepare("SELECT 1"); // lightweight sync wrap using BEGIN/COMMIT
    void seedBlogsTx;
    db.exec("BEGIN");
    try {
      for (const post of blogPosts) {
        const author = blogAuthors[post.author] || blogAuthors.maya;
        insertBlog.run(
          post.slug,
          post.title,
          post.description,
          post.category,
          JSON.stringify(post.tags || []),
          post.author || "maya",
          author.name,
          author.role,
          author.initials,
          post.date,
          Number(post.readTime) || 5,
          post.image,
          post.imageAlt,
          post.featured ? 1 : 0,
          post.popular ? 1 : 0,
          post.seoTitle || post.title,
          post.seoDescription || post.description,
          post.intro,
          JSON.stringify(post.sections || []),
          now,
          now,
        );
      }
      db.exec("COMMIT");
    } catch (error) {
      db.exec("ROLLBACK");
      throw error;
    }
  }

  // Seed editable site content sections if missing
  const upsertContent = db.prepare(`
    INSERT OR IGNORE INTO site_content (key, value_json, updated_at, updated_by)
    VALUES (?, ?, ?, 'system')
  `);
  for (const [key, value] of Object.entries(defaultSiteContent)) {
    upsertContent.run(key, JSON.stringify(value), now);
  }
}

export function getDb() {
  if (globalThis.__jaanifyDb) {
    return globalThis.__jaanifyDb;
  }

  const dbPath = resolveDbPath();
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });

  const db = new DatabaseSync(dbPath);
  createSchema(db);
  seedDatabase(db);

  globalThis.__jaanifyDb = db;
  return db;
}
