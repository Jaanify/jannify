import ContactPageContent from "../../components/contact-page-content";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Contact Jaanify",
  description: "Get in touch with the Jaanify team. We would love to hear from you.",
};

export default async function ContactPage() {
  return <ContactPageContent idPrefix="contact-page" />;
}
