import { cookies, headers } from "next/headers";
import { getSupabaseAdmin } from "../../../../lib/supabase-admin";
import {
  checkLoginRateLimit,
  clearFailedLogins,
  createSession,
  getSessionCookieOptions,
  recordFailedLogin,
  ROLE_PERMISSIONS,
  SESSION_COOKIE_NAME,
  verifyDummyPassword,
  verifyPassword,
} from "../../../../lib/auth";
import { getClientIp, readJsonWithLimit, isPayloadTooLargeError, jsonError } from "../../../../lib/api-guards";

const MAX_EMAIL_LENGTH = 254;
const MAX_PASSWORD_LENGTH = 256;

// Global per-IP cap to slow down spray attacks even when emails rotate.
const IP_WINDOW_MS = 15 * 60 * 1000;
const IP_MAX_ATTEMPTS = 30;

async function checkIpRateLimit(ip) {
  const key = `login:ip:${ip}`;
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("login_rate_limits")
      .select("failed_count, reset_at")
      .eq("key", key)
      .maybeSingle();
    if (error || !data) return { allowed: true };
    if (Date.now() > new Date(data.reset_at).getTime()) return { allowed: true };
    if (data.failed_count >= IP_MAX_ATTEMPTS) {
      return { allowed: false, retryAfterSeconds: Math.ceil((new Date(data.reset_at).getTime() - Date.now()) / 1000) };
    }
    return { allowed: true };
  } catch (error) {
    console.error("IP rate limit check failed:", error.message);
    return { allowed: true };
  }
}

async function recordIpFailure(ip) {
  try {
    const supabase = getSupabaseAdmin();
    const key = `login:ip:${ip}`;
    const now = Date.now();
    const { data, error } = await supabase
      .from("login_rate_limits")
      .select("failed_count, reset_at")
      .eq("key", key)
      .maybeSingle();
    if (error) return;
    const current = !data || now > new Date(data.reset_at).getTime();
    const count = current ? 1 : data.failed_count + 1;
    const resetAt = current ? now + IP_WINDOW_MS : new Date(data.reset_at).getTime();
    await supabase.from("login_rate_limits").upsert(
      { key, failed_count: count, reset_at: new Date(resetAt).toISOString() },
      { onConflict: "key" },
    );
  } catch (error) {
    console.error("IP rate limit record failed:", error.message);
  }
}

export async function POST(request) {
  const ip = getClientIp(request);

  // Enforce request body limit before parsing.
  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > 16 * 1024) {
    return jsonError("Request body too large.", 413);
  }

  const ipGuard = await checkIpRateLimit(ip);
  if (!ipGuard.allowed) {
    return jsonError(
      "Too many login attempts. Please try again later.",
      429,
      { "Retry-After": String(ipGuard.retryAfterSeconds) },
    );
  }

  let payload;
  try {
    payload = await readJsonWithLimit(request, 16 * 1024);
  } catch (error) {
    if (isPayloadTooLargeError(error)) return jsonError("Request body too large.", 413);
    return jsonError("Invalid request payload.", 400);
  }

  const email = String(payload?.email || "").trim().toLowerCase();
  const password = String(payload?.password || "");

  if (!email || !password) {
    return jsonError("Email and password are required.", 400);
  }
  if (email.length > MAX_EMAIL_LENGTH || password.length > MAX_PASSWORD_LENGTH) {
    return jsonError("Invalid credentials format.", 400);
  }

  const rateKey = `${ip}:${email}`;
  const rateCheck = await checkLoginRateLimit(rateKey);
  if (!rateCheck.allowed) {
    return jsonError(
      `Too many failed attempts. Please try again in ${rateCheck.retryAfterSeconds} seconds.`,
      429,
      { "Retry-After": String(rateCheck.retryAfterSeconds) },
    );
  }

  const { data: user, error } = await getSupabaseAdmin()
    .from("admin_users")
    .select("*")
    .eq("email", email)
    .maybeSingle();

  if (error) {
    return jsonError("Login service unavailable.", 503);
  }

  if (!user || !user.is_active || !verifyPassword(password, user.password_hash)) {
    if (!user || !user.is_active) verifyDummyPassword(password);
    await recordFailedLogin(rateKey);
    await recordIpFailure(ip);
    return jsonError("Invalid email or password.", 401);
  }

  await clearFailedLogins(rateKey);
  const { rawToken, expiresAt } = await createSession(user.id);

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, rawToken, getSessionCookieOptions(expiresAt));

  return Response.json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      permissions: ROLE_PERMISSIONS[user.role] || [],
    },
  });
}
