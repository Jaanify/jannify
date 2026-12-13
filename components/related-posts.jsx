import BlogCard from "./blog-card";
import Link from "next/link";

export default function RelatedPosts({ posts }) {
  return (
    <section className="related-stories band" aria-labelledby="related-title">
      <div className="wrap">
        <div className="blog-section-topline">
          <div>
            <span className="eyebrow">Keep exploring</span>
            <h2 id="related-title">A few more stories for you</h2>
          </div>
          <Link className="blog-read-link" href="/blog">
            All stories <span aria-hidden="true">→</span>
          </Link>
        </div>
        <div className="blog-card-grid related-grid">
          {posts.map((post) => (
            <BlogCard post={post} key={post.slug} />
          ))}
        </div>
      </div>
    </section>
  );
}
