import { requireAdminApi } from "../../../../../lib/auth";
import { deleteAdminUser, updateAdminUser } from "../../../../../lib/data-service";

export async function PATCH(request, { params }) {
  const { admin, errorResponse } = await requireAdminApi("security");
  if (errorResponse) return errorResponse;

  const { id } = await params;
  let payload;
  try {
    payload = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  try {
    const user = await updateAdminUser(id, payload || {}, admin.id);
    return Response.json({ user });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Could not update user." },
      { status: 400 },
    );
  }
}

export async function DELETE(_request, { params }) {
  const { admin, errorResponse } = await requireAdminApi("security");
  if (errorResponse) return errorResponse;

  const { id } = await params;
  try {
    await deleteAdminUser(id, admin.id);
    return Response.json({ ok: true });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Could not delete user." },
      { status: 400 },
    );
  }
}
