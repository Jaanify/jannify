import { checkRateLimit, getClientIp, jsonError, readJsonWithLimit, recordRequest, sanitizePath, strictIdentifier } from "../../../../lib/api-guards";
import { trackAnalyticsEvent } from "../../../../lib/data-service";

const RATE_LIMIT = { limit: 120, windowMs: 60 * 1000 }; // 120 events / min / IP

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export async function POST(request) {
  const ip = getClientIp(request);
  const ipKey = `analytics:ip:${ip}`;

  const guard = await checkRateLimit(ipKey, RATE_LIMIT);
  if (!guard.allowed) {
    return jsonError(
      "Too many analytics events. Please try again later.",
      429,
      { "Retry-After": String(guard.retryAfterSeconds) },
    );
  }
  await recordRequest(ipKey, RATE_LIMIT.windowMs);

  let payload;
  try {
    payload = await readJsonWithLimit(request);
  } catch (error) {
    if (error?.name === "PayloadTooLargeError") return jsonError("Request body too large.", 413);
    return jsonError("Invalid request payload.", 400);
  }

  if (!payload || typeof payload !== "object") {
    return jsonError("Invalid request payload.", 400);
  }

  const pagePath = sanitizePath(payload?.path);
  if (!pagePath) {
    return jsonError("Invalid path.", 400);
  }
  if (pagePath.startsWith("/x7-management") || pagePath.startsWith("/admin") || pagePath.startsWith("/api/")) {
    return Response.json({ ok: true });
  }

  const rawSlug = payload?.eventType === "blog_view" ? payload.slug : null;
  const slug = rawSlug ? strictIdentifier(String(rawSlug), { max: 160, pattern: "^[a-z0-9-]+$" }) : null;
  if (payload?.eventType === "blog_view" && !slug) {
    return jsonError("Invalid slug.", 400);
  }

  const visitorId = strictIdentifier(payload?.visitorId, { max: 120, pattern: "^[A-Za-z0-9_-]+$" }) || "anon";

  try {
    await trackAnalyticsEvent({
      eventType: payload?.eventType === "blog_view" ? "blog_view" : "page_view",
      path: pagePath,
      slug,
      visitorId,
    });
  } catch (error) {
    // Analytics must never break the page experience.
    console.error("Analytics tracking failed:", error.message);
    return Response.json({ ok: true });
  }

  return Response.json({ ok: true });
}
