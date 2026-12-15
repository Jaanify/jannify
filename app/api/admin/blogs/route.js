import { revalidatePath } from "next/cache";
import { requireAdminApi } from "../../../../lib/auth";
import {
  createBlog,
  getAllBlogsForAdmin,
  getAvailableBlogImages,
} from "../../../../lib/data-service";

export async function GET() {
  const { errorResponse } = await requireAdminApi("blogs");
  if (errorResponse) return errorResponse;

  return Response.json({
    blogs: await getAllBlogsForAdmin(),
    availableImages: await getAvailableBlogImages(),
  });
}

export async function POST(request) {
  const { errorResponse } = await requireAdminApi("blogs");
  if (errorResponse) return errorResponse;

  let payload;
  try {
    payload = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  try {
    const blog = await createBlog(payload);
    revalidatePath("/");
    revalidatePath("/blog");
    revalidatePath(`/blog/${blog.slug}`);
    return Response.json({ blog }, { status: 201 });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Could not create blog." },
      { status: 400 },
    );
  }
}
