import { contactEmails } from "../../../data/contact";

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

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.CONTACT_FROM_EMAIL;
  if (!apiKey || !from) {
    return Response.json(
      {
        error:
          "The contact form is temporarily unavailable. Please email linksay01@yahoo.com or Info@jaanify.com.",
      },
      { status: 503 },
    );
  }

  let emailResponse;
  try {
    emailResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: contactEmails,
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
    console.error("Could not reach Resend for contact email", error);
    return Response.json(
      { error: "We couldn’t send your message right now. Please try again shortly." },
      { status: 502 },
    );
  }

  if (!emailResponse.ok) {
    console.error("Resend contact email failed", emailResponse.status);
    return Response.json(
      { error: "We couldn’t send your message right now. Please try again shortly." },
      { status: 502 },
    );
  }

  return Response.json({ message: "Thanks for reaching out. Your message has been received." });
}
