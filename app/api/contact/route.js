import { createContactQuery, getAllSiteContent } from "../../../lib/data-service";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const fieldLimits = {
  username: 50,
  fullName: 100,
  email: 254,
  message: 5000,
};

function getField(value, maxLength) {
  if (typeof value !== "string") {
    return null;
  }

  const trimmed = value.trim();
  return trimmed && trimmed.length <= maxLength ? trimmed : null;
}

export async function POST(request) {
  let payload;
  try {
    payload = await request.json();
  } catch {
    return Response.json({ error: "Please submit the form again." }, { status: 400 });
  }

  const submission = {
    username: getField(payload?.username, fieldLimits.username),
    fullName: getField(payload?.fullName, fieldLimits.fullName),
    email: getField(payload?.email, fieldLimits.email),
    message: getField(payload?.message, fieldLimits.message),
  };

  if (
    Object.values(submission).some((value) => value === null) ||
    !emailPattern.test(submission.email)
  ) {
    return Response.json(
      { error: "Check each field and enter a valid email address." },
      { status: 400 },
    );
  }

  // Always persist the query in the Admin Panel database
  await createContactQuery(submission);

  // Optionally forward via Resend if configured
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.CONTACT_FROM_EMAIL;
  if (apiKey && from) {
    const content = await getAllSiteContent();
    const recipients =
      content.contactSettings?.emails?.length > 0
        ? content.contactSettings.emails
        : ["linksay01@yahoo.com", "Info@jaanify.com"];

    try {
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from,
          to: recipients,
          reply_to: submission.email,
          subject: `Jaanify contact form: ${submission.fullName}`,
          text: [
            `Username: ${submission.username}`,
            `Full name: ${submission.fullName}`,
            `Email: ${submission.email}`,
            "",
            "Message:",
            submission.message,
          ].join("\n"),
        }),
      });
    } catch (error) {
      console.error("Optional Resend forwarding failed; query saved in DB:", error);
    }
  }

  return Response.json({
    message: "Thanks for reaching out. Your message has been received.",
  });
}
