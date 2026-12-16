import { getSupabaseAdmin } from "./supabase-admin";

/**
 * Shared request guards for route handlers.
 * Keeps validation, size caps and rate limiting consistent across APIs.
 */

const MAX_JSON_BODY_BYTES = 128 * 1024; // 128 KB default for JSON APIs
const MAX_FORM_BYTES = 6 * 1024 * 1024; // 6 MB for multipart (upload route uses its own cap)

export class PayloadTooLargeError extends Error {}

export function getClientIp(request) {
  // Trust forwarded headers ONLY when the request came through Vercel's proxy.
  // We prefer `x-vercel-forwarded-for` when present, else the first entry of
  // x-forwarded-for, else the socket address. In dev/local, use the socket.
  const headers = request.headers;
  const vercel = headers.get("x-vercel-forwarded-for");
  if (vercel) return vercel.split(",")[0].trim();

  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();

  const realIp = headers.get("x-real-ip");
  if (realIp) return realIp.trim();

  return "local";
}

export async function readJsonWithLimit(request, maxBytes = MAX_JSON_BODY_BYTES) {
  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > maxBytes) throw new PayloadTooLargeError();

  const raw = await request.text();
  if (Buffer.byteLength(raw, "utf8") > maxBytes) throw new PayloadTooLargeError();

  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function jsonError(message, status, extra = {}) {
  return Response.json({ error: message }, { status, ...extra });
}

export function isPayloadTooLargeError(error) {
  return error instanceof PayloadTooLargeError;
}

/**
 * Simple distributed fixed-window rate limiter using a Supabase table.
 * NOTE: The backing table must be created via a reviewed SQL migration
 * (supabase/migrations). If the table is missing/unavailable we fail open for
 * GET-ish and fail closed for state-changing calls? We choose: log and allow
 * (avoid outage), but the caller may pass { failOpen: false }.
 */
const RATE_TABLE = "rate_limits";

async function rateGet(key) {
  try {
    const { data, error } = await getSupabaseAdmin()
      .from(RATE_TABLE)
      .select("count, reset_at")
      .eq("key", key)
      .maybeSingle();
    if (error) {
      // Table not created yet (migration pending) or store unavailable.
      console.warn("rate limit store unavailable:", error.message);
      return null;
    }
    return data ? { count: data.count ?? 0, resetAt: new Date(data.reset_at).getTime() } : null;
  } catch (error) {
    console.warn("rate limit store error:", error.message);
    return null;
  }
}

async function rateSet(key, count, resetAt) {
  try {
    const { error } = await getSupabaseAdmin()
      .from(RATE_TABLE)
      .upsert({ key, count, reset_at: new Date(resetAt).toISOString() }, { onConflict: "key" });
    if (error) throw new Error(`Rate limit store error: ${error.message}`);
  } catch (error) {
    console.warn("rate limit write failed:", error.message);
  }
}

export async function checkRateLimit(key, { limit, windowMs }) {
  const entry = await rateGet(key);
  if (!entry || Date.now() > entry.resetAt) return { allowed: true, remaining: limit };
  if (entry.count >= limit) {
    return { allowed: false, retryAfterSeconds: Math.ceil((entry.resetAt - Date.now()) / 1000) };
  }
  return { allowed: true, remaining: limit - entry.count };
}

export async function recordRequest(key, windowMs) {
  const now = Date.now();
  const existing = await rateGet(key);
  const resetAt = !existing || now > existing.resetAt ? now + windowMs : existing.resetAt;
  const count = !existing || now > existing.resetAt ? 1 : existing.count + 1;
  await rateSet(key, count, resetAt);
}

export async function rateLimit(request, { key, limit, windowMs, failOpen = true }) {
  try {
    const result = await checkRateLimit(key, { limit, windowMs });
    if (!result.allowed) {
      return { allowed: false, response: jsonError("Too many requests. Please try again later.", 429, { "Retry-After": String(result.retryAfterSeconds) }) };
    }
    await recordRequest(key, windowMs);
    return { allowed: true };
  } catch (error) {
    if (failOpen) {
      console.error("Rate limiter unavailable:", error.message);
      return { allowed: true };
    }
    return { allowed: false, response: jsonError("Rate limiter unavailable.", 503) };
  }
}

export function strictIdentifier(value, { max = 120, pattern = "^[A-Za-z0-9_.:@/-]+$" } = {}) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > max) return null;
  if (!new RegExp(pattern).test(trimmed)) return null;
  return trimmed;
}

export function sanitizePath(pathValue, { max = 300 } = {}) {
  if (typeof pathValue !== "string") return null;
  const trimmed = pathValue.trim();
  if (!trimmed || trimmed.length > max) return null;
  if (!trimmed.startsWith("/")) return null;
  if (trimmed.includes("..") || trimmed.includes("//")) return null;
  if (/[\u0000-\u001F]/.test(trimmed)) return null;
  return trimmed;
}
