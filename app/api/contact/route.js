import {
  checkRateLimit,
  getClientIp,
  isPayloadTooLargeError,
  jsonError,
  readJsonWithLimit,
  recordRequest,
  sanitizePath,
} from "../../../lib/api-guards";
import { createContactQuery, getAllSiteContent } from "../../../lib/data-service";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const fieldLimits = {
  username: 50,
  fullName: 100,
  email: 254,
  message: 5000,
};

const RATE_LIMIT = { limit: 5, windowMs: 15 * 60 * 1000 }; // 5 submissions / 15 min / IP

function getField(value, maxLength) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed && trimmed.length <= maxLength ? trimmed : null;
}

export async function POST(request) {
  const ip = getClientIp(request);
  const ipKey = `contact:ip:${ip}`;

  // Distributed rate limit (fails open if the rate-limit store is unavailable).
  const ipGuard = await checkRateLimit(ipKey, RATE_LIMIT);
  if (!ipGuard.allowed) {
    return jsonError(
      "Too many submissions. Please try again later.",
      429,
      { "Retry-After": String(ipGuard.retryAfterSeconds) },
    );
  }
  await recordRequest(ipKey, RATE_LIMIT.windowMs);

  let payload;
  try {
    payload = await readJsonWithLimit(request);
  } catch (error) {
    if (isPayloadTooLargeError(error)) {
      return jsonError("Request body too large.", 413);
    }
    return jsonError("Please submit the form again.", 400);
  }

  if (!payload || typeof payload !== "object") {
    return jsonError("Invalid request payload.", 400);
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
    return jsonError("Check each field and enter a valid email address.", 400);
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
        : [];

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
      console.error("Optional Resend forwarding failed; query saved in DB:", error.message);
    }
  }

  return Response.json({
    message: "Thanks for reaching out. Your message has been received.",
  });
}
