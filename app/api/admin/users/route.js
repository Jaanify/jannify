import { requireAdminApi } from "../../../../lib/auth";
import { createAdminUser, listAdminUsers } from "../../../../lib/data-service";

export async function GET() {
  const { errorResponse } = await requireAdminApi("security");
  if (errorResponse) return errorResponse;

  return Response.json({ users: await listAdminUsers() });
}

export async function POST(request) {
  const { errorResponse } = await requireAdminApi("security");
  if (errorResponse) return errorResponse;

  let payload;
  try {
    payload = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  try {
    const user = await createAdminUser(payload || {});
    return Response.json({ user }, { status: 201 });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Could not create user." },
      { status: 400 },
    );
  }
}
