import { requireAdminApi } from "../../../../../lib/auth";
import {
  deleteContactQuery,
  getContactQueryById,
  updateContactQuery,
} from "../../../../../lib/data-service";

export async function PATCH(request, { params }) {
  const { admin, errorResponse } = await requireAdminApi("contacts");
  if (errorResponse) return errorResponse;

  const { id } = await params;
  const existing = await getContactQueryById(id);
  if (!existing) {
    return Response.json({ error: "Contact query not found." }, { status: 404 });
  }

  let payload;
  try {
    payload = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const patch = {};
  if (payload?.status) {
    patch.status = payload.status;
  }

  let emailDelivered = false;
  if (typeof payload?.reply === "string" && payload.reply.trim()) {
    const replyText = payload.reply.trim().slice(0, 5000);
    patch.adminReply = replyText;
    patch.repliedAt = new Date().toISOString();
    patch.repliedBy = `${admin.name} (${admin.email})`;
    if (!patch.status && existing.status === "unread") {
      patch.status = "read";
    }

    const apiKey = process.env.RESEND_API_KEY;
    const from = process.env.CONTACT_FROM_EMAIL;
    if (apiKey && from) {
      try {
        const res = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from,
            to: [existing.email],
            subject: `Re: Your message to Jaanify`,
            text: [
              `Hi ${existing.fullName},`,
              "",
              replyText,
              "",
              "— The Jaanify Team",
            ].join("\n"),
          }),
        });
        emailDelivered = res.ok;
      } catch (error) {
        console.error("Admin reply email failed:", error);
      }
    }
    patch.replyDelivery = emailDelivered ? "resend" : "saved_only";
  }

  const updated = await updateContactQuery(id, patch);
  return Response.json({ query: updated, emailDelivered });
}

export async function DELETE(_request, { params }) {
  const { errorResponse } = await requireAdminApi("contacts");
  if (errorResponse) return errorResponse;

  const { id } = await params;
  const deleted = await deleteContactQuery(id);
  if (!deleted) {
    return Response.json({ error: "Contact query not found." }, { status: 404 });
  }
  return Response.json({ ok: true });
}
