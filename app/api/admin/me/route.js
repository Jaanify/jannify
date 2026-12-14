import { getDb } from "../../../lib/db";
import { hashPassword, requireAdminApi, verifyPassword } from "../../../lib/auth";

export async function GET() {
  const { admin, errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;
  return Response.json({ user: admin });
}

export async function PATCH(request) {
  const { admin, errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  let payload;
  try {
    payload = await request.json();
  } catch {
    return Response.json({ error: "Invalid payload." }, { status: 400 });
  }

  const db = getDb();
  const userRow = db
    .prepare("SELECT * FROM admin_users WHERE id = ?")
    .get(admin.id);
  if (!userRow) {
    return Response.json({ error: "Account not found." }, { status: 404 });
  }

  if (payload?.name !== undefined) {
    const cleanName = String(payload.name).trim();
    if (!cleanName) {
      return Response.json({ error: "Name cannot be empty." }, { status: 400 });
    }
    db.prepare("UPDATE admin_users SET name = ? WHERE id = ?").run(
      cleanName,
      admin.id,
    );
  }

  if (payload?.newPassword) {
    const currentPassword = String(payload.currentPassword || "");
    const newPassword = String(payload.newPassword || "");

    if (!verifyPassword(currentPassword, userRow.password_hash)) {
      return Response.json(
        { error: "Current password is incorrect." },
        { status: 400 },
      );
    }
    if (newPassword.length < 8) {
      return Response.json(
        { error: "New password must be at least 8 characters." },
        { status: 400 },
      );
    }

    db.prepare("UPDATE admin_users SET password_hash = ? WHERE id = ?").run(
      hashPassword(newPassword),
      admin.id,
    );
  }

  const updated = db
    .prepare("SELECT id, name, email, role FROM admin_users WHERE id = ?")
    .get(admin.id);

  return Response.json({ user: updated });
}
