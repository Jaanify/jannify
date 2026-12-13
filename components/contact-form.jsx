"use client";

import { useState } from "react";

export default function ContactForm({ idPrefix = "contact" }) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState(null);

  async function handleSubmit(event) {
    event.preventDefault();
    setIsSubmitting(true);
    setStatus(null);

    const form = event.currentTarget;
    const formData = new FormData(form);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(formData)),
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Your message could not be sent. Please try again.");
      }

      form.reset();
      setStatus({ type: "success", message: result.message });
    } catch (error) {
      setStatus({
        type: "error",
        message:
          error instanceof Error
            ? error.message
            : "Your message could not be sent. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="contact-form" onSubmit={handleSubmit}>
      <div className="contact-fields">
        <div className="contact-field">
          <label htmlFor={`${idPrefix}-username`}>Username</label>
          <input
            autoComplete="username"
            id={`${idPrefix}-username`}
            maxLength={50}
            name="username"
            placeholder="Your username"
            required
          />
        </div>
        <div className="contact-field">
          <label htmlFor={`${idPrefix}-full-name`}>Full name</label>
          <input
            autoComplete="name"
            id={`${idPrefix}-full-name`}
            maxLength={100}
            name="fullName"
            placeholder="Your full name"
            required
          />
        </div>
        <div className="contact-field contact-field-wide">
          <label htmlFor={`${idPrefix}-email`}>Email</label>
          <input
            autoComplete="email"
            id={`${idPrefix}-email`}
            maxLength={254}
            name="email"
            placeholder="you@example.com"
            required
            type="email"
          />
        </div>
        <div className="contact-field contact-field-wide">
          <label htmlFor={`${idPrefix}-message`}>Message</label>
          <textarea
            id={`${idPrefix}-message`}
            maxLength={5000}
            name="message"
            placeholder="Tell us how we can help..."
            required
            rows={5}
          />
        </div>
      </div>
      <button className="btn pri contact-submit" disabled={isSubmitting} type="submit">
        {isSubmitting ? "Sending message..." : "Send message"}
        {!isSubmitting && <span aria-hidden="true">→</span>}
      </button>
      <p className="contact-form-note">We’ll only use your details to respond to your message.</p>
      {status && (
        <p
          className={`contact-form-status is-${status.type}`}
          role={status.type === "error" ? "alert" : "status"}
        >
          {status.message}
        </p>
      )}
    </form>
  );
}
