import Link from "next/link";
import BrandLink from "./brand-link";
import { contactEmails } from "../data/contact";

const quickLinks = [
  ["home", "Home"],
  ["about", "About"],
  ["features", "Features"],
  ["premium", "Premium"],
  ["faq", "FAQ"],
];

export default function SiteFooter({
  isBlog = false,
  isSubpage = false,
  emails = contactEmails,
}) {
  const isHomepage = !isBlog && !isSubpage;
  const subpageHref = (id) => (id === "home" ? "/" : `/#${id}`);
  const activeEmails = Array.isArray(emails) && emails.length > 0 ? emails : contactEmails;

  return (
    <footer className="band">
      <div className="wrap">
        <div className="fg">
          <div>
            <BrandLink isBlog={isBlog || isSubpage} />
            <p className="tl">Bringing Hearts Closer.</p>
            <p className="about-t">
              A private, trusted space for friends and Partners.
            </p>
            <div className="soc" aria-label="Social media">
              <button
                type="button"
                data-modal="social"
                aria-label="Instagram"
              >
                <svg viewBox="0 0 24 24">
                  <path d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3zm5 3.500A4.500 4.500 0 1 1 7.500 12 4.500 4.500 0 0 1 12 7.500zm0 2A2.500 2.500 0 1 0 14.500 12 2.500 2.500 0 0 0 12 9.500zM17.300 5.800a1.100 1.100 0 1 1-1.100 1.100 1.100 1.100 0 0 1 1.100-1.100z" />
                </svg>
              </button>
              <button type="button" data-modal="social" aria-label="TikTok">
                <svg viewBox="0 0 24 24">
                  <path d="M16.600 2h-3.200v13.200a2.800 2.800 0 1 1-2.800-2.800c.3 0 .6 0 .8.100V9.200a6 6 0 1 0 5.200 5.900V8.600a7.300 7.300 0 0 0 4.300 1.400V6.800a4.300 4.300 0 0 1-4.300-4.800z" />
                </svg>
              </button>
              <a
                href="https://www.facebook.com/share/1AFNykVfJq/"
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
              >
                <svg viewBox="0 0 24 24">
                  <path d="M13.500 22v-8.200h2.800l.5-3.300h-3.300V8.400c0-.9.400-1.700 1.800-1.700h1.600V3.800A20 20 0 0 0 14.600 3.600c-2.500 0-4.100 1.500-4.100 4.200v2.700H7.800v3.300h2.700V22z" />
                </svg>
              </a>
            </div>
          </div>
          <div>
            <h4>Quick links</h4>
            <ul>
              {quickLinks.map(([id, label]) => (
                <li key={id}>
                  {isHomepage ? (
                    <a href={`#${id}`} data-go={id}>
                      {label}
                    </a>
                  ) : (
                    <Link href={subpageHref(id)}>{label}</Link>
                  )}
                </li>
              ))}
              <li>
                <Link href="/blog">Blog</Link>
              </li>
            </ul>
          </div>
          <div>
            <h4>Legal</h4>
            <ul>
              <li>
                <button className="lnk" type="button" data-modal="privacy">
                  Privacy Policy
                </button>
              </li>
              <li>
                <button className="lnk" type="button" data-modal="terms">
                  Terms &amp; Conditions
                </button>
              </li>
            </ul>
          </div>
          <div>
            <h4>Contact</h4>
            <ul>
              {activeEmails.map((email) => (
                <li key={email}>
                  <a href={`mailto:${email}`}>{email}</a>
                </li>
              ))}
              <li><Link href="/contact-us">Contact Us</Link></li>
            </ul>
          </div>
        </div>
        <div className="copy">
          <span>&copy; {new Date().getFullYear()} Jaanify. All rights reserved.</span>
          <span>
            Designed and developed by{" "}
            <a href="https://www.premiumdevelopers.co/" target="_blank" rel="noreferrer">
              PremiumDevelopers
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
}
