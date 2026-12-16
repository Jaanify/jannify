
import "./globals.css";
import AnalyticsTracker from "../components/analytics-tracker";
import RootLoadingScreen from "../components/loader/root-loading-screen";
import SiteInteractions from "../components/site-interactions";
import SiteModal from "../components/site-modal";
import {
  DEFAULT_DESCRIPTION_CONSTANT,
  DEFAULT_TITLE_CONSTANT,
  getSiteUrl,
  SITE_NAME_CONSTANT,
} from "../lib/seo";

export const metadata = {
  metadataBase: getSiteUrl(),
  title: {
    default: DEFAULT_TITLE_CONSTANT,
    template: "%s",
  },
  description: DEFAULT_DESCRIPTION_CONSTANT,
  applicationName: SITE_NAME_CONSTANT,
  authors: [{ name: SITE_NAME_CONSTANT }],
  keywords: [
    "Jaanify",
    "relationships",
    "couples",
    "communication",
    "friendship",
    "dating advice",
    "long distance relationship",
    "love",
  ],
  openGraph: {
    type: "website",
    siteName: SITE_NAME_CONSTANT,
    locale: "en_US",
    title: DEFAULT_TITLE_CONSTANT,
    description: DEFAULT_DESCRIPTION_CONSTANT,
    url: getSiteUrl().toString(),
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: `${SITE_NAME_CONSTANT} — Bringing Hearts Closer`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: DEFAULT_TITLE_CONSTANT,
    description: DEFAULT_DESCRIPTION_CONSTANT,
    images: ["/opengraph-image"],
  },
  alternates: { canonical: getSiteUrl().toString() },
  robots: { index: true, follow: true },
  icons: {
    icon: "/icon.svg",
    apple: "/icon.svg",
  },
  manifest: "/manifest.webmanifest",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#b01e45",
};

export default function RootLayout({ children }) {
  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME_CONSTANT,
    url: getSiteUrl().toString(),
    description: DEFAULT_DESCRIPTION_CONSTANT,
  };

  return (
    <html lang="en" className="js">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap"
          rel="stylesheet"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(websiteJsonLd).replace(/</g, "\\u003c"),
          }}
        />
      </head>
      <body>
        <RootLoadingScreen />
        {children}
        <AnalyticsTracker />
        <SiteModal />
        <SiteInteractions />
      </body>
    </html>
  );
}
