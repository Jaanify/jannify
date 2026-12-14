import "./globals.css";
import AnalyticsTracker from "../components/analytics-tracker";
import SiteInteractions from "../components/site-interactions";
import SiteModal from "../components/site-modal";

export const metadata = {
  ...(process.env.NEXT_PUBLIC_SITE_URL && {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL),
  }),
  title: "Jaanify | Bringing Hearts Closer",
  description:
    "A private, trusted space to chat with friends, connect with your Partner and keep the moments that matter, all in one place.",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="js">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        {children}
        <AnalyticsTracker />
        <SiteModal />
        <SiteInteractions />
      </body>
    </html>
  );
}
