import Link from "next/link";
import SiteHeader from "./site-header";

/**
 * Renders a legal document from CMS content (sections of heading + paragraphs).
 * Used by /terms and /privacy-policy so admins can edit content in /admin/content.
 */
export default function LegalDocument({ content, notFound = false }) {
  if (!content) {
    return (
      <div className="site legal-page">
        <main className="container legal-main">
          <p className="legal-muted">Content is unavailable. Please check back later.</p>
          <Link className="btn pri" href="/">
            Back to home
          </Link>
        </main>
      </div>
    );
  }

  const { intro, sections = [] } = content;
  const updated = content.effectiveDate || content.updatedAt || null;

  return (
    <div className="site legal-page">
      <SiteHeader />
      <main className="container legal-main">
        <article className="legal-doc">
          <header className="legal-header">
            <h1>{content.title || "Legal"}</h1>
            <p className="legal-muted">
              {updated ? `Effective / last updated: ${updated}` : null}
            </p>
          </header>

          {intro && <p className="legal-lead">{intro}</p>}

          <div className="legal-body">
            {sections.map((section, index) => (
              <section key={`${section.heading}-${index}`} className="legal-section">
                {section.heading && <h2>{section.heading}</h2>}
                {(section.paragraphs || []).map((paragraph, i) => (
                  <p key={i}>{paragraph}</p>
                ))}
                {section.list && section.list.length > 0 && (
                  <ul>
                    {section.list.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>

          <footer className="legal-footer">
            <p>
              Questions? Write to{" "}
              <a href="mailto:info@jaanify.com">info@jaanify.com</a> or{" "}
              <a href="mailto:linksay01@yahoo.com">linksay01@yahoo.com</a>.
            </p>
            <p>
              <Link href="/">← Back to home</Link>
            </p>
          </footer>
        </article>
      </main>
    </div>
  );
}
