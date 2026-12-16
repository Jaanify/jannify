import ContactPageContent from "../../components/contact-page-content";
import { pageMetadata } from "../../lib/seo";

export const metadata = pageMetadata({
  title: "Contact Jaanify — Get in Touch",
  description:
    "Questions about Jaanify, your relationship or the Journal? Send us a message and our team will get back to you shortly.",
  path: "/contact",
  tags: ["contact Jaanify", "contact us", "support", "reach us"],
});

export const dynamic = "force-dynamic";

export default async function ContactPage() {
  return <ContactPageContent idPrefix="contact-page" />;
}
