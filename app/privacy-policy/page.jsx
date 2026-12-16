import { getAllSiteContent } from "../../lib/data-service";
import { pageMetadata } from "../../lib/seo";
import LegalDocument from "../../components/legal-document";

export const metadata = pageMetadata({
  title: "Privacy Policy | Jaanify",
  description:
    "See how Jaanify collects, uses, shares, and protects your information, plus your choices and rights.",
  path: "/privacy-policy",
  canonicalPath: "/privacy-policy",
  tags: ["privacy policy", "Jaanify privacy", "data protection", "your data"],
});

export const dynamic = "force-dynamic";

export default async function PrivacyPolicyPage() {
  const content = await getAllSiteContent();
  const policy = content.privacy_policy
    ? { ...content.privacy_policy, title: "Privacy Policy" }
    : null;
  return <LegalDocument content={policy} />;
}
