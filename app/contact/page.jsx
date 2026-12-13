import ContactForm from "../../components/contact-form";
import SiteFooter from "../../components/site-footer";
import SiteHeader from "../../components/site-header";
import { contactEmails } from "../../data/contact";

export const metadata = {
  title: "Contact Jaanify",
  description: "Get in touch with the Jaanify team. We would love to hear from you.",
};

export default function ContactPage() {
  return (
    <div className="site contact-page">
      <SiteHeader isSubpage />
      <main>
        <section className="contact-section contact-page-section band" id="contact">
          <div className="wrap">
            <div className="contact-intro">
              <span className="eyebrow">We’re here for you</span>
              <h1>Let’s start a conversation.</h1>
              <p>
                Have a question, an idea, or feedback to share? Send us a note and
                the Jaanify team will get back to you.
              </p>
              <div className="contact-email-list">
                <span className="contact-email-caption">Or email us directly</span>
                {contactEmails.map((email) => (
                  <a href={`mailto:${email}`} key={email}>
                    <span aria-hidden="true">✉</span>
                    {email}
                  </a>
                ))}
              </div>
              <div className="contact-promise">
                <span aria-hidden="true">♡</span>
                <p>Your message matters. We’ll read it with care.</p>
              </div>
            </div>
            <div className="contact-form-panel">
              <div className="contact-form-heading">
                <span className="contact-form-icon" aria-hidden="true">✦</span>
                <div>
                  <h2>Send us a message</h2>
                  <p>Fill in the details below and we’ll be in touch.</p>
                </div>
              </div>
              <ContactForm idPrefix="contact-page" />
            </div>
          </div>
        </section>
      </main>
      <SiteFooter isSubpage />
    </div>
  );
}
