import BrandLink from "./brand-link";

const navigationLinks = [
  ["home", "Home"],
  ["about", "About"],
  ["features", "Features"],
  ["premium", "Premium"],
  ["faq", "FAQ"],
  ["contact", "Contact"],
];

export default function SiteHeader({ isBlog = false, isSubpage = false }) {
  const sectionHref = (id) =>
    isBlog || (isSubpage && id !== "contact") ? `/#${id}` : `#${id}`;
  const isHomepage = !isBlog && !isSubpage;

  return (
    <header className="top band">
      <div className="wrap">
        <BrandLink isBlog={isBlog || isSubpage} />
        <button
          className="burger"
          id="burger"
          type="button"
          aria-label="Open menu"
          aria-expanded={false}
          aria-controls="nav"
        >
          <span />
        </button>
        <nav className="nav" id="nav" aria-label="Main">
          {navigationLinks.map(([id, label]) => (
            <a
              className="l"
              href={sectionHref(id)}
              {...(isHomepage && { "data-go": id })}
              key={id}
            >
              {label}
            </a>
          ))}
          <a
            className={`l${isBlog ? " on" : ""}`}
            href="/blog"
            aria-current={isBlog ? "page" : undefined}
          >
            Blog
          </a>
          <button className="btn pri sm" type="button" data-modal="download">
            Download App
          </button>
        </nav>
      </div>
    </header>
  );
}
