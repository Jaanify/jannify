import crypto from "node:crypto";
import { cookies, headers } from "next/headers";
import { getSupabaseAdmin } from "./supabase-admin";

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

// Dummy hash verified against when an account does not exist (or is
// inactive), so login timing does not reveal whether an email is registered.
let cachedDummyHash = null;
export function verifyDummyPassword(password) {
  if (!cachedDummyHash) {
    cachedDummyHash = hashPassword(crypto.randomBytes(24).toString("hex"));
  }
  return verifyPassword(typeof password === "string" ? password : "", cachedDummyHash);
}

function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

/**
 * Distributed login rate limiting via Supabase, so limits hold across
 * serverless instances. Old in-memory store is replaced.
 */
const RATE_LIMIT_TABLE = "login_rate_limits";

async function rateLimitGet(key) {
  const { data, error } = await getSupabaseAdmin()
    .from(RATE_LIMIT_TABLE)
    .select("failed_count, reset_at")
    .eq("key", key)
    .maybeSingle();
  if (error || !data) return null;
  return {
    count: data.failed_count ?? 0,
    resetAt: new Date(data.reset_at).getTime(),
  };
}

async function rateLimitSet(key, count, resetAt) {
  const { error } = await getSupabaseAdmin()
    .from(RATE_LIMIT_TABLE)
    .upsert(
      { key, failed_count: count, reset_at: new Date(resetAt).toISOString() },
      { onConflict: "key" },
    );
  if (error) throw new Error(`Rate limit store error: ${error.message}`);
}

export async function checkLoginRateLimit(key) {
  const entry = await rateLimitGet(key);
  if (!entry) return { allowed: true };

  if (Date.now() > entry.resetAt) return { allowed: true };

  if (entry.count >= MAX_FAILED_ATTEMPTS) {
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil((entry.resetAt - Date.now()) / 1000),
    };
  }
  return { allowed: true };
}

export async function recordFailedLogin(key) {
  const now = Date.now();
  const existing = await rateLimitGet(key);
  if (!existing || now > existing.resetAt) {
    await rateLimitSet(key, 1, now + LOGIN_WINDOW_MS);
    return;
  }
  await rateLimitSet(key, existing.count + 1, existing.resetAt);
}

export async function clearFailedLogins(key) {
  const supabase = getSupabaseAdmin();
  await supabase.from(RATE_LIMIT_TABLE).delete().eq("key", key);
}

export async function createSession(userId) {
  const supabase = getSupabaseAdmin();
  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashToken(rawToken);
  const now = new Date();
  const expiresAt = new Date(
    now.getTime() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000,
  ).toISOString();

  const { error } = await supabase.from("admin_sessions").insert({
    id: tokenHash,
    user_id: userId,
    expires_at: expiresAt,
    created_at: now.toISOString(),
  });
  if (error) throw new Error(`Could not create session: ${error.message}`);

  await supabase
    .from("admin_users")
    .update({ last_login_at: now.toISOString() })
    .eq("id", userId);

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

  const supabase = getSupabaseAdmin();
  const tokenHash = hashToken(rawToken);

  const { data: session, error: sessionError } = await supabase
    .from("admin_sessions")
    .select("id, expires_at, user_id")
    .eq("id", tokenHash)
    .maybeSingle();
  if (sessionError || !session) return null;

  const { data: row, error: userError } = await supabase
    .from("admin_users")
    .select("id, name, email, role, is_active, last_login_at")
    .eq("id", session.user_id)
    .maybeSingle();
  if (userError || !row || !row.is_active) return null;

  if (new Date(session.expires_at).getTime() <= Date.now()) {
    await supabase.from("admin_sessions").delete().eq("id", tokenHash);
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
    await getSupabaseAdmin()
      .from("admin_sessions")
      .delete()
      .eq("id", hashToken(rawToken));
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
