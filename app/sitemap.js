import { getSupabaseAdmin } from "../lib/supabase-admin";
import { getSiteUrl } from "../lib/seo";

export const dynamic = "force-dynamic";

export default async function sitemap() {
  const base = getSiteUrl();
  const staticRoutes = [
    { url: base.toString(), lastModified: new Date(), changeFrequency: "weekly", priority: 1 },
    { url: new URL("/blog", base).toString(), lastModified: new Date(), changeFrequency: "weekly", priority: 0.9 },
    { url: new URL("/contact", base).toString(), changeFrequency: "monthly", priority: 0.5 },
    { url: new URL("/contact-us", base).toString(), changeFrequency: "monthly", priority: 0.4 },
    { url: new URL("/terms", base).toString(), changeFrequency: "yearly", priority: 0.3 },
    { url: new URL("/privacy-policy", base).toString(), changeFrequency: "yearly", priority: 0.3 },
  ];

  try {
    const { data: posts, error } = await getSupabaseAdmin()
      .from("blogs")
      .select("slug, updated_at")
      .eq("status", "published");

    if (!error && Array.isArray(posts)) {
      const blogRoutes = posts.map((post) => ({
        url: new URL(`/blog/${post.slug}`, base).toString(),
        lastModified: post.updated_at ? new Date(post.updated_at) : new Date(),
        changeFrequency: "monthly",
        priority: 0.7,
      }));
      return [...staticRoutes, ...blogRoutes];
    }
  } catch {
    // Fall back to static routes if Supabase is unreachable.
  }

  return staticRoutes;
}
