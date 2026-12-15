import ContactFormPanel from "./contact-form-panel";
import SiteFooter from "./site-footer";
import SiteHeader from "./site-header";
import { getAllSiteContent } from "../lib/data-service";

/**
 * Shared layout and content for the Contact Us page, driven by CMS site content.
 */
export default async function ContactPageContent({ idPrefix = "contact-us-page" }) {
  const { contactSettings } = await getAllSiteContent();
  const emails = contactSettings.emails || [];

  return (
    <div className="site contact-page">
      <SiteHeader isSubpage />
      <main>
        <section className="contact-hero band">
          <div className="wrap contact-hero-inner">
            <div className="contact-hero-copy">
              <span className="eyebrow">{contactSettings.pageEyebrow}</span>
              <h1>
                {contactSettings.pageTitlePrefix}
                <br />
                <em>{contactSettings.pageTitleAccent}</em>
              </h1>
              <p>{contactSettings.pageLead}</p>
              <a className="btn pri" href="#contact">
                Send a message
                <span aria-hidden="true"> ↓</span>
              </a>
              <div className="contact-hero-note">
                <span aria-hidden="true">♡</span>
                {contactSettings.pagePromise}
              </div>
            </div>
            <div className="contact-hero-art" aria-hidden="true">
              <div className="contact-hero-orbit contact-hero-orbit-one" />
              <div className="contact-hero-orbit contact-hero-orbit-two" />
              <div className="contact-hero-card contact-hero-card-back">
                <span className="contact-card-spark">✳</span>
                <span>Always happy to listen</span>
              </div>
              <div className="contact-hero-card contact-hero-card-main">
                <span className="contact-card-label">Direct support</span>
                <span className="contact-card-title">
                  Every
                  <br />
                  message
                  <br />
                  matters to us.
                </span>
                <span className="contact-card-heart">♡</span>
              </div>
              <div className="contact-hero-bubble">
                <span aria-hidden="true">✉</span> reply with care
              </div>
              <span className="contact-hero-star contact-hero-star-one">✦</span>
              <span className="contact-hero-star contact-hero-star-two">✧</span>
            </div>
          </div>
          <div className="wrap contact-hero-channels">
            <span>Direct channels</span>
            {emails.map((email) => (
              <a href={`mailto:${email}`} key={email}>
                {email}
              </a>
            ))}
            <a href="#contact">Message form</a>
          </div>
        </section>

        <section className="contact-section band" id="contact">
          <div className="wrap">
            <div className="contact-intro">
              <span className="eyebrow">We’re here for you</span>
              <h2>Let’s start a conversation.</h2>
              <p>{contactSettings.homeLead}</p>
              <div className="contact-email-list">
                <span className="contact-email-caption">You can also reach us at</span>
                {emails.map((email) => (
                  <a href={`mailto:${email}`} key={email}>
                    <span aria-hidden="true">✉</span>
                    {email}
                  </a>
                ))}
              </div>
              <div className="contact-promise">
                <span aria-hidden="true">♡</span>
                <p>{contactSettings.pagePromise}</p>
              </div>
            </div>
            <ContactFormPanel
              idPrefix={idPrefix}
              subtitle="Fill in the details below and we’ll be in touch."
            />
          </div>
        </section>
      </main>
      <SiteFooter isSubpage emails={emails} />
    </div>
  );
}
