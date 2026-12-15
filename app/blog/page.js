import Link from "next/link";
import BlogCard from "../../components/blog-card";
import BlogListingControls from "../../components/blog-listing-controls";
import SiteFooter from "../../components/site-footer";
import SiteHeader from "../../components/site-header";
import { getAllSiteContent, getPublishedBlogs } from "../../lib/data-service";
import { pageMetadata } from "../../lib/seo";

export const dynamic = "force-dynamic";

export const metadata = pageMetadata({
  title: "The Jaanify Journal — Relationship & Love Stories",
  description:
    "Read thoughtful Jaanify Journal stories on relationships, communication, friendship and everyday connection. Practical advice and stories for feeling closer.",
  path: "/blog",
  type: "website",
  tags: [
    "relationship advice",
    "Jaanify Journal",
    "communication",
    "friendship",
    "love stories",
    "couples",
  ],
});

export default async function BlogIndexPage() {
  const posts = await getPublishedBlogs();
  const { contactSettings } = await getAllSiteContent();
  const categories = ["All stories", ...new Set(posts.map((post) => post.category))];

  const featuredPost = posts.find((post) => post.featured) || posts[0] || null;
  const popularPosts = posts.filter((post) => post.popular).slice(0, 3);
  const latestPosts = featuredPost
    ? posts.filter((post) => post.slug !== featuredPost.slug)
    : posts;

  return (
    <div className="site blog-site">
      <SiteHeader isBlog />
      <main>
        <section className="blog-hero band">
          <div className="wrap blog-hero-inner">
            <div className="blog-hero-copy">
              <span className="eyebrow">The Jaanify Journal</span>
              <h1>
                A little closer,
                <br />
                <em>one story at a time.</em>
              </h1>
              <p>
                Gentle ideas for showing up, listening well, and making more
                room for the people who make life feel like yours.
              </p>
              <a className="btn pri" href="#latest-stories">
                Find your next read
                <span aria-hidden="true"> ↓</span>
              </a>
              <div className="blog-hero-note">
                <span aria-hidden="true">♡</span>
                Made for the moments that bring us closer
              </div>
            </div>
            <div className="blog-hero-art" aria-hidden="true">
              <div className="blog-hero-orbit blog-hero-orbit-one" />
              <div className="blog-hero-orbit blog-hero-orbit-two" />
              <div className="blog-hero-note-card blog-hero-note-back">
                <span className="blog-note-spark">✳</span>
                <span>A little note, just because</span>
              </div>
              <div className="blog-hero-note-card blog-hero-note-main">
                <span className="blog-note-label">A thought for today</span>
                <span className="blog-note-title">
                  The smallest
                  <br />
                  moments mean
                  <br />
                  the most.
                </span>
                <span className="blog-note-heart">♡</span>
              </div>
              <div className="blog-hero-bubble">
                <span aria-hidden="true">♥</span> thinking of you
              </div>
              <span className="blog-hero-star blog-hero-star-one">✦</span>
              <span className="blog-hero-star blog-hero-star-two">✧</span>
            </div>
          </div>
          <div className="wrap blog-topics">
            <span>Explore a feeling</span>
            {categories.slice(1, 5).map((category) => (
              <a
                href={`/blog?category=${encodeURIComponent(category)}`}
                key={category}
              >
                {category}
              </a>
            ))}
          </div>
        </section>

        {featuredPost && (
          <section className="blog-featured-section band">
            <div className="wrap">
              <div className="blog-section-topline">
                <div>
                  <span className="eyebrow">A story to start with</span>
                  <h2>Chosen with care</h2>
                </div>
                <p>Thoughtful reads for every kind of close connection.</p>
              </div>
              <div className="blog-featured-layout">
                <BlogCard post={featuredPost} featured />
                {popularPosts.length > 0 && (
                  <aside className="blog-popular" aria-labelledby="popular-stories">
                    <div className="blog-popular-heading">
                      <span className="blog-popular-spark" aria-hidden="true">
                        ✳
                      </span>
                      <div>
                        <span className="eyebrow">Reader favourites</span>
                        <h2 id="popular-stories">Worth a little time</h2>
                      </div>
                    </div>
                    <ol className="blog-popular-list">
                      {popularPosts.map((post, index) => (
                        <li key={post.slug}>
                          <span className="blog-popular-number">
                            {String(index + 1).padStart(2, "0")}
                          </span>
                          <div>
                            <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                            <span>
                              {post.category} <i aria-hidden="true">·</i>{" "}
                              {post.readTime} min read
                            </span>
                          </div>
                        </li>
                      ))}
                    </ol>
                    <div className="blog-popular-footer">
                      <span>Good ideas are better when shared.</span>
                      <span aria-hidden="true">♡</span>
                    </div>
                  </aside>
                )}
              </div>
            </div>
          </section>
        )}

        <div className="wrap">
          <BlogListingControls posts={latestPosts} categories={categories} />
        </div>

        <section className="blog-invitation band">
          <div className="wrap">
            <div className="blog-invitation-card">
              <span className="blog-invitation-flower" aria-hidden="true">
                ✳
              </span>
              <span className="eyebrow">A little more connection</span>
              <h2>Make room for the moments that matter.</h2>
              <p>
                Jaanify brings friends and Partners closer, one thoughtful
                moment at a time.
              </p>
              <Link className="btn pri" href="/#home">
                Discover Jaanify
              </Link>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter isBlog emails={contactSettings.emails} />
    </div>
  );
}
