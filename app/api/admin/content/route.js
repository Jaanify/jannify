import { revalidatePath } from "next/cache";
import { requireAdminApi } from "../../../../lib/auth";
import {
  getAllSiteContent,
  updateSiteContentSection,
} from "../../../../lib/data-service";

export async function GET() {
  const { errorResponse } = await requireAdminApi("content");
  if (errorResponse) return errorResponse;

  return Response.json({ content: await getAllSiteContent() });
}

export async function PUT(request) {
  const { admin, errorResponse } = await requireAdminApi("content");
  if (errorResponse) return errorResponse;

  let payload;
  try {
    payload = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const section = String(payload?.section || "");
  const data = payload?.data;

  try {
    const updated = await updateSiteContentSection(section, data, admin.email);
    revalidatePath("/");
    revalidatePath("/contact");
    revalidatePath("/contact-us");
    revalidatePath("/blog");
    return Response.json({ section, data: updated });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Could not save content." },
      { status: 400 },
    );
  }
}
