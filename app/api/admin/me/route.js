import { getSupabaseAdmin } from "../../../../lib/supabase-admin";
import {
  hashPassword,
  requireAdminApi,
  verifyPassword,
} from "../../../../lib/auth";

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

  const supabase = getSupabaseAdmin();
  const { data: userRow, error } = await supabase
    .from("admin_users")
    .select("*")
    .eq("id", admin.id)
    .maybeSingle();
  if (error) {
    return Response.json({ error: "Account not found." }, { status: 404 });
  }
  if (!userRow) {
    return Response.json({ error: "Account not found." }, { status: 404 });
  }

  if (payload?.name !== undefined) {
    const cleanName = String(payload.name).trim();
    if (!cleanName) {
      return Response.json({ error: "Name cannot be empty." }, { status: 400 });
    }
    const { error: updErr } = await supabase
      .from("admin_users")
      .update({ name: cleanName })
      .eq("id", admin.id);
    if (updErr) return Response.json({ error: "Could not update name." }, { status: 400 });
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

    const { error: pwErr } = await supabase
      .from("admin_users")
      .update({ password_hash: hashPassword(newPassword) })
      .eq("id", admin.id);
    if (pwErr) return Response.json({ error: "Could not update password." }, { status: 400 });

    // Revoke all existing sessions so a stolen session can't stay valid after
    // a password change. The current user must sign in again. (The session
    // cookie itself is ignored on the next request because its row is gone.)
    await supabase.from("admin_sessions").delete().eq("user_id", admin.id);
  }

  const { data: updated, error: selErr } = await supabase
    .from("admin_users")
    .select("id, name, email, role")
    .eq("id", admin.id)
    .single();
  if (selErr) return Response.json({ error: "Could not reload user." }, { status: 500 });

  return Response.json({ user: updated });
}
