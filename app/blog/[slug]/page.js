import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import ArticleContent from "../../../components/article-content";
import ArticleTableOfContents from "../../../components/article-table-of-contents";
import RelatedPosts from "../../../components/related-posts";
import ShareLinks from "../../../components/share-links";
import SiteFooter from "../../../components/site-footer";
import SiteHeader from "../../../components/site-header";
import {
  blogAuthors,
  blogPosts,
  formatArticleDate,
  getBlogPost,
  getRelatedPosts,
} from "../../../data/blogs";

export const dynamicParams = false;

export function generateStaticParams() {
  return blogPosts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) return {};

  const author = blogAuthors[post.author];
  const image = `/images/blog/${post.image}`;
  const articleUrl = `/blog/${post.slug}`;

  return {
    title: post.seoTitle,
    description: post.seoDescription,
    keywords: post.tags,
    authors: [{ name: author.name }],
    alternates: { canonical: articleUrl },
    openGraph: {
      title: post.seoTitle,
      description: post.seoDescription,
      type: "article",
      url: articleUrl,
      publishedTime: `${post.date}T09:00:00Z`,
      authors: [author.name],
      tags: post.tags,
      images: [{ url: image, width: 1200, height: 760, alt: post.imageAlt }],
    },
    twitter: {
      card: "summary_large_image",
      title: post.seoTitle,
      description: post.seoDescription,
      images: [{ url: image, alt: post.imageAlt }],
    },
  };
}

function ArticleNavigation({ currentPost }) {
  const currentIndex = blogPosts.findIndex(
    (post) => post.slug === currentPost.slug,
  );
  const previousPost = blogPosts[(currentIndex + 1) % blogPosts.length];
  const nextPost =
    blogPosts[(currentIndex - 1 + blogPosts.length) % blogPosts.length];

  return (
    <nav className="article-neighbours wrap" aria-label="More stories">
      <Link
        className="article-neighbour article-neighbour-previous"
        href={`/blog/${previousPost.slug}`}
      >
        <span>← Previous story</span>
        <strong>{previousPost.title}</strong>
      </Link>
      <Link
        className="article-neighbour article-neighbour-next"
        href={`/blog/${nextPost.slug}`}
      >
        <span>Next story →</span>
        <strong>{nextPost.title}</strong>
      </Link>
    </nav>
  );
}

function ArticleStructuredData({ post, author }) {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  const absoluteUrl = (pathname) =>
    siteUrl ? new URL(pathname, siteUrl).toString() : pathname;
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.seoDescription,
    image: absoluteUrl(`/images/blog/${post.image}`),
    datePublished: `${post.date}T09:00:00Z`,
    dateModified: `${post.date}T09:00:00Z`,
    author: {
      "@type": "Person",
      name: author.name,
      jobTitle: author.role,
    },
    publisher: {
      "@type": "Organization",
      name: "Jaanify",
      logo: {
        "@type": "ImageObject",
        url: absoluteUrl("/jaanify-logo.png"),
      },
    },
    mainEntityOfPage: absoluteUrl(`/blog/${post.slug}`),
    articleSection: post.category,
    keywords: post.tags.join(", "),
    timeRequired: `PT${post.readTime}M`,
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
      }}
    />
  );
}

export default async function BlogArticlePage({ params }) {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) notFound();

  const author = blogAuthors[post.author];
  const relatedPosts = getRelatedPosts(post);

  return (
    <div className="site blog-site">
      <ArticleStructuredData post={post} author={author} />
      <SiteHeader isBlog />
      <main>
        <div className="article-top band" id="article-top">
          <div className="wrap">
            <nav className="article-breadcrumbs" aria-label="Breadcrumb">
              <Link href="/">Home</Link>
              <span aria-hidden="true">/</span>
              <Link href="/blog">The Journal</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">{post.category}</span>
            </nav>
            <div className="article-heading">
              <Link
                className="blog-category-label article-category"
                href={`/blog?category=${encodeURIComponent(post.category)}`}
              >
                {post.category}
              </Link>
              <h1>{post.title}</h1>
              <p className="article-deck">{post.description}</p>
              <div className="article-byline">
                <span className="blog-avatar blog-avatar-large" aria-hidden="true">
                  {author.initials}
                </span>
                <span className="article-author-name">
                  <strong>{author.name}</strong>
                  <span>{author.role}</span>
                </span>
                <span className="article-byline-divider" aria-hidden="true" />
                <time dateTime={post.date}>{formatArticleDate(post.date)}</time>
                <span className="article-byline-divider" aria-hidden="true" />
                <span>{post.readTime} min read</span>
              </div>
            </div>
            <figure className="article-cover">
              <Image
                src={`/images/blog/${post.image}`}
                alt={post.imageAlt}
                fill
                priority
                sizes="(max-width: 900px) 100vw, 1120px"
                unoptimized
              />
              <figcaption>
                <span className="article-cover-mark" aria-hidden="true">
                  ♡
                </span>
                <span>Stories for feeling closer</span>
              </figcaption>
            </figure>
          </div>
        </div>

        <div className="wrap article-layout">
          <ArticleTableOfContents sections={post.sections} />
          <div className="article-reading-column">
            <ArticleContent post={post} />
            <div className="article-tags" aria-label="Topics">
              <span>Filed under</span>
              {post.tags.map((tag) => (
                <Link
                  href={`/blog?search=${encodeURIComponent(tag)}`}
                  key={tag}
                >
                  {tag}
                </Link>
              ))}
            </div>
            <ShareLinks title={post.title} />
          </div>
        </div>

        <section className="article-cta band">
          <div className="wrap">
            <div className="article-cta-card">
              <span className="article-cta-heart" aria-hidden="true">
                ♡
              </span>
              <span className="eyebrow">Keep the conversation going</span>
              <h2>Make more room for your favourite people.</h2>
              <p>
                Find your people, share the everyday, and keep the moments that
                matter close.
              </p>
              <Link className="btn pri" href="/#home">
                Meet Jaanify
              </Link>
            </div>
          </div>
        </section>

        <RelatedPosts posts={relatedPosts} />
        <ArticleNavigation currentPost={post} />
      </main>
      <SiteFooter isBlog />
    </div>
  );
}
