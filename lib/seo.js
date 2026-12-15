
/**
 * Central SEO helpers. Keeps titles/descriptions/OG/Twitter consistent and
 * guarantees absolute canonical/OG/Twitter URLs (needed for social scrapers).
 *
 * Domain resolution order:
 *  1) NEXT_PUBLIC_SITE_URL (set in Vercel/local to the real canonical domain)
 *  2) VERCEL_PROJECT_PRODUCTION_URL / VERCEL_URL (auto on Vercel)
 *  3) http://localhost:3000 for local dev
 *
 * NOTE: never put fake business data (ratings, reviews, fake address) in schema.
 */

const SITE_NAME = "Jaanify";
const DEFAULT_TITLE = "Jaanify | Bringing Hearts Closer";
const DEFAULT_DESCRIPTION =
  "A private, trusted space to chat with friends, connect with your Partner and keep the moments that matter, all in one place.";

export function getSiteUrl() {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return new URL(explicit);

  const vercel =
    process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
  if (vercel) return new URL(`https://${vercel}`);

  return new URL("http://localhost:3000");
}

export function absoluteUrl(path = "/") {
  return new URL(path, getSiteUrl()).toString();
}

export function trimTitle(title) {
  // Keep titles concise; append brand only when not already present.
  const withBrand = title.includes(SITE_NAME) ? title : `${title} | ${SITE_NAME}`;
  return withBrand.length > 60
    ? `${withBrand.slice(0, 57).trimEnd()}…`
    : withBrand;
}

export function pageMetadata(input) {
  const {
    title,
    description,
    path = "/",
    type = "website",
    image,
    imageAlt,
    publishedTime,
    modifiedTime,
    authors,
    tags,
    noindex = false,
    canonicalPath,
  } = input;

  const canonical = canonicalPath ?? path;
  const ogImage = image
    ? absoluteUrl(image.startsWith("http") ? image : image)
    : absoluteUrl("/og-default.jpg");

  const meta = {
    title,
    description,
    keywords: tags?.length ? tags.join(", ") : undefined,
    alternates: { canonical: absoluteUrl(canonical) },
    robots: noindex ? { index: false, follow: false } : { index: true, follow: true },
    openGraph: {
      type,
      siteName: SITE_NAME,
      locale: "en_US",
      title: trimTitle(title),
      description,
      url: absoluteUrl(canonical),
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: imageAlt || title,
        },
      ],
      ...(type === "article" && publishedTime
        ? { publishedTime }
        : {}),
      ...(type === "article" && modifiedTime
        ? { modifiedTime }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: trimTitle(title),
      description,
      images: [ogImage],
    },
  };

  if (authors?.length) {
    meta.authors = authors.map((name) => ({ name }));
  }
  if (type === "article" && tags?.length) {
    meta.keywords = tags.join(", ");
  }

  return meta;
}

export const SITE_NAME_CONSTANT = SITE_NAME;
export const DEFAULT_TITLE_CONSTANT = DEFAULT_TITLE;
export const DEFAULT_DESCRIPTION_CONSTANT = DEFAULT_DESCRIPTION;
