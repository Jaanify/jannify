import crypto from "node:crypto";
import { cookies } from "next/headers";
import { getDb } from "./db";

export const SESSION_COOKIE_NAME = "jaanify_admin_session";
const SESSION_TTL_DAYS = 7;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILED_ATTEMPTS = 8;

export const ROLES = {
  SUPER_ADMIN: "super_admin",
  EDITOR: "editor",
  SUPPORT: "support",
};

export const ROLE_LABELS = {
  super_admin: "Super Admin",
  editor: "Content Editor",
  support: "Support Agent",
};

export const ROLE_PERMISSIONS = {
  super_admin: ["dashboard", "blogs", "contacts", "content", "security"],
  editor: ["dashboard", "blogs", "content"],
  support: ["dashboard", "contacts"],
};

export function hasPermission(role, permission) {
  if (!role || !permission) return false;
  return (ROLE_PERMISSIONS[role] || []).includes(permission);
}

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password, storedHash) {
  if (typeof password !== "string" || typeof storedHash !== "string") {
    return false;
  }
  const [salt, originalHex] = storedHash.split(":");
  if (!salt || !originalHex) return false;

  const original = Buffer.from(originalHex, "hex");
  const derived = crypto.scryptSync(password, salt, 64);
  if (original.length !== derived.length) return false;
  return crypto.timingSafeEqual(original, derived);
}

function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

function getAttemptStore() {
  if (!globalThis.__jaanifyLoginAttempts) {
    globalThis.__jaanifyLoginAttempts = new Map();
  }
  return globalThis.__jaanifyLoginAttempts;
}

export function checkLoginRateLimit(key) {
  const store = getAttemptStore();
  const entry = store.get(key);
  if (!entry) return { allowed: true };

  if (Date.now() > entry.resetAt) {
    store.delete(key);
    return { allowed: true };
  }

  if (entry.count >= MAX_FAILED_ATTEMPTS) {
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil((entry.resetAt - Date.now()) / 1000),
    };
  }
  return { allowed: true };
}

export function recordFailedLogin(key) {
  const store = getAttemptStore();
  const existing = store.get(key);
  if (!existing || Date.now() > existing.resetAt) {
    store.set(key, { count: 1, resetAt: Date.now() + LOGIN_WINDOW_MS });
  } else {
    existing.count += 1;
  }
}

export function clearFailedLogins(key) {
  getAttemptStore().delete(key);
}

export function createSession(userId) {
  const db = getDb();
  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashToken(rawToken);
  const now = new Date();
  const expiresAt = new Date(
    now.getTime() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000,
  ).toISOString();

  db.prepare(`
    INSERT INTO admin_sessions (id, user_id, expires_at, created_at)
    VALUES (?, ?, ?, ?)
  `).run(tokenHash, userId, expiresAt, now.toISOString());

  db.prepare(`UPDATE admin_users SET last_login_at = ? WHERE id = ?`).run(
    now.toISOString(),
    userId,
  );

  return { rawToken, expiresAt };
}

export function getSessionCookieOptions(expiresAt) {
  return {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    expires: new Date(expiresAt),
  };
}

export async function getCurrentAdmin() {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!rawToken) return null;

  const db = getDb();
  const tokenHash = hashToken(rawToken);

  const row = db
    .prepare(`
      SELECT
        u.id,
        u.name,
        u.email,
        u.role,
        u.is_active,
        u.last_login_at,
        s.expires_at
      FROM admin_sessions s
      JOIN admin_users u ON u.id = s.user_id
      WHERE s.id = ?
    `)
    .get(tokenHash);

  if (!row || !row.is_active) {
    return null;
  }

  if (new Date(row.expires_at).getTime() <= Date.now()) {
    db.prepare("DELETE FROM admin_sessions WHERE id = ?").run(tokenHash);
    return null;
  }

  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    lastLoginAt: row.last_login_at,
    permissions: ROLE_PERMISSIONS[row.role] || [],
  };
}

export async function destroyCurrentSession() {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (rawToken) {
    const db = getDb();
    db.prepare("DELETE FROM admin_sessions WHERE id = ?").run(
      hashToken(rawToken),
    );
  }
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function requireAdminApi(permission) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return {
      errorResponse: Response.json(
        { error: "Authentication required." },
        { status: 401 },
      ),
    };
  }
  if (permission && !hasPermission(admin.role, permission)) {
    return {
      errorResponse: Response.json(
        { error: "You do not have permission to perform this action." },
        { status: 403 },
      ),
    };
  }
  return { admin };
}
