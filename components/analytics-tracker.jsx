"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

function getOrCreateVisitorId() {
  try {
    const key = "jaanify_visitor_id";
    let id = window.localStorage.getItem(key);
    if (!id) {
      id =
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `v-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      window.localStorage.setItem(key, id);
    }
    return id;
  } catch {
    return "anon";
  }
}

export default function AnalyticsTracker() {
  const pathname = usePathname();
  const lastTrackedRef = useRef("");

  useEffect(() => {
    if (!pathname || pathname.startsWith("/x7-management") || pathname.startsWith("/admin")) return;
    if (lastTrackedRef.current === pathname) return;
    lastTrackedRef.current = pathname;

    const visitorId = getOrCreateVisitorId();
    const isBlogArticle =
      pathname.startsWith("/blog/") && pathname.length > "/blog/".length;
    const slug = isBlogArticle ? pathname.slice("/blog/".length).split("/")[0] : null;

    const sendEvent = (payload) => {
      fetch("/api/analytics/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        keepalive: true,
      }).catch(() => {});
    };

    sendEvent({
      eventType: "page_view",
      path: pathname,
      visitorId,
    });

    if (isBlogArticle && slug) {
      sendEvent({
        eventType: "blog_view",
        path: pathname,
        slug,
        visitorId,
      });
    }
  }, [pathname]);

  return null;
}
