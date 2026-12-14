import ContactForm from "./contact-form";

/**
 * Shared contact form card used on the homepage and contact pages.
 */
export default function ContactFormPanel({
  idPrefix,
  subtitle = "We’ll get back to you as soon as we can.",
}) {
  return (
    <div className="contact-form-panel">
      <div className="contact-form-heading">
        <span className="contact-form-icon" aria-hidden="true">✦</span>
        <div>
          <h2>Send us a message</h2>
          <p>{subtitle}</p>
        </div>
      </div>
      <ContactForm idPrefix={idPrefix} />
    </div>
  );
}
