import { getSiteUrl } from "../lib/seo";

export default function robots() {
  const base = getSiteUrl();

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // Admin panel should never be indexed or crawled.
        disallow: ["/x7-management", "/admin", "/api/"],
      },
    ],
    sitemap: new URL("/sitemap.xml", base).toString(),
    host: base.toString(),
  };
}
