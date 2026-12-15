import ContactPageContent from "../../components/contact-page-content";
import { pageMetadata } from "../../lib/seo";

export const metadata = pageMetadata({
  title: "Contact Us | Jaanify — Questions & Support",
  description:
    "Reach the Jaanify team for questions about the app, the Journal or your relationship. We usually reply within one business day.",
  path: "/contact-us",
  canonicalPath: "/contact-us",
  tags: ["contact us", "Jaanify support", "get in touch", "customer service"],
});

// This page reads site content from Supabase at runtime — never prerender it
// at build time (build environments may not have the server-side key).
export const dynamic = "force-dynamic";

export default async function ContactUsPage() {
  return <ContactPageContent idPrefix="contact-us-page" />;
}
