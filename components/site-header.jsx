import Link from "next/link";
import BrandLink from "./brand-link";

const sectionLinks = [
  ["home", "Home"],
  ["about", "About"],
  ["features", "Features"],
  ["premium", "Premium"],
  ["faq", "FAQ"],
];

export default function SiteHeader({ isBlog = false, isSubpage = false }) {
  const isHomepage = !isBlog && !isSubpage;
  const subpageHref = (id) => (id === "home" ? "/" : `/#${id}`);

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
          {sectionLinks.map(([id, label]) =>
            isHomepage ? (
              <a className="l" href={`#${id}`} data-go={id} key={id}>
                {label}
              </a>
            ) : (
              <Link className="l" href={subpageHref(id)} key={id}>
                {label}
              </Link>
            ),
          )}
          <Link
            className={`l${isSubpage ? " on" : ""}`}
            href="/contact-us"
            aria-current={isSubpage ? "page" : undefined}
          >
            Contact Us
          </Link>
          <Link
            className={`l${isBlog ? " on" : ""}`}
            href="/blog"
            aria-current={isBlog ? "page" : undefined}
          >
            Blog
          </Link>
          <button className="btn pri sm" type="button" data-modal="download">
            Download App
          </button>
        </nav>
      </div>
    </header>
  );
}
