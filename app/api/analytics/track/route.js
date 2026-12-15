import { trackAnalyticsEvent } from "../../../../lib/data-service";

export async function POST(request) {
  let payload;
  try {
    payload = await request.json();
  } catch {
    return Response.json({ ok: false }, { status: 400 });
  }

  const pagePath = typeof payload?.path === "string" ? payload.path : "/";
  if (pagePath.startsWith("/admin")) {
    return Response.json({ ok: true });
  }

  await trackAnalyticsEvent({
    eventType: payload?.eventType === "blog_view" ? "blog_view" : "page_view",
    path: pagePath,
    slug: typeof payload?.slug === "string" ? payload.slug : null,
    visitorId: typeof payload?.visitorId === "string" ? payload.visitorId : "anon",
  });

  return Response.json({ ok: true });
}
