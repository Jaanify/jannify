import Image from "next/image";
import Link from "next/link";
import { blogAuthors } from "../data/blogs";
import { formatArticleDate, resolveBlogImageSrc } from "../lib/blog-utils";

export default function BlogCard({ post, featured = false }) {
  const fallbackAuthor = blogAuthors[post.author] || blogAuthors.maya;
  const authorName = post.authorName || fallbackAuthor.name;
  const authorInitials = post.authorInitials || fallbackAuthor.initials;

  return (
    <article className={`blog-card${featured ? " blog-card-featured" : ""}`}>
      <Link
        className="blog-card-image"
        href={`/blog/${post.slug}`}
        aria-label={`Read ${post.title}`}
      >
        <Image
          src={resolveBlogImageSrc(post.image)}
          alt={post.imageAlt}
          fill
          sizes={
            featured
              ? "(max-width: 760px) 100vw, 58vw"
              : "(max-width: 650px) 100vw, (max-width: 1000px) 50vw, 33vw"
          }
          unoptimized
        />
        {featured && <span className="blog-feature-pill">Editor&apos;s pick</span>}
      </Link>
      <div className="blog-card-copy">
        <div className="blog-card-kicker">
          <span className="blog-category-label">{post.category}</span>
          <span className="blog-reading-time">{post.readTime} min read</span>
        </div>
        <h3>
          <Link href={`/blog/${post.slug}`}>{post.title}</Link>
        </h3>
        <p>{post.description}</p>
        <div className="blog-card-bottom">
          <div className="blog-author">
            <span className="blog-avatar" aria-hidden="true">
              {authorInitials}
            </span>
            <span>
              <strong>{authorName}</strong>
              <time dateTime={post.date}>{formatArticleDate(post.date)}</time>
            </span>
          </div>
          <Link
            className="blog-read-link"
            href={`/blog/${post.slug}`}
            aria-label={`Read ${post.title}`}
          >
            Read story <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </article>
  );
}
