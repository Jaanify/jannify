import { getAllSiteContent } from "../../lib/data-service";
import { pageMetadata } from "../../lib/seo";
import LegalDocument from "../../components/legal-document";

export const metadata = pageMetadata({
  title: "Terms & Conditions | Jaanify",
  description:
    "Read Jaanify's Terms & Conditions: acceptable use, accounts, Partner connections, subscriptions, content, moderation, liability, and more.",
  path: "/terms",
  canonicalPath: "/terms",
  tags: ["terms and conditions", "Jaanify terms", "user agreement", "service terms"],
});

export const dynamic = "force-dynamic";

export default async function TermsPage() {
  const content = await getAllSiteContent();
  const terms = content.terms
    ? { ...content.terms, title: "Terms & Conditions" }
    : null;
  return <LegalDocument content={terms} />;
}
