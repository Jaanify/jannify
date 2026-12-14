import { revalidatePath } from "next/cache";
import { requireAdminApi } from "../../../../lib/auth";
import {
  deleteBlog,
  getAvailableBlogImages,
  getBlogByIdForAdmin,
  updateBlog,
} from "../../../../lib/data-service";

export async function GET(_request, { params }) {
  const { errorResponse } = await requireAdminApi("blogs");
  if (errorResponse) return errorResponse;

  const { id } = await params;
  const blog = getBlogByIdForAdmin(id);
  if (!blog) {
    return Response.json({ error: "Blog post not found." }, { status: 404 });
  }

  return Response.json({
    blog,
    availableImages: getAvailableBlogImages(),
  });
}

export async function PATCH(request, { params }) {
  const { errorResponse } = await requireAdminApi("blogs");
  if (errorResponse) return errorResponse;

  const { id } = await params;
  const existing = getBlogByIdForAdmin(id);
  if (!existing) {
    return Response.json({ error: "Blog post not found." }, { status: 404 });
  }

  let payload;
  try {
    payload = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  try {
    const blog = updateBlog(id, payload);
    revalidatePath("/");
    revalidatePath("/blog");
    revalidatePath(`/blog/${existing.slug}`);
    revalidatePath(`/blog/${blog.slug}`);
    return Response.json({ blog });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Could not update blog." },
      { status: 400 },
    );
  }
}

export async function DELETE(_request, { params }) {
  const { errorResponse } = await requireAdminApi("blogs");
  if (errorResponse) return errorResponse;

  const { id } = await params;
  const existing = getBlogByIdForAdmin(id);
  if (!existing) {
    return Response.json({ error: "Blog post not found." }, { status: 404 });
  }

  deleteBlog(id);
  revalidatePath("/");
  revalidatePath("/blog");
  revalidatePath(`/blog/${existing.slug}`);

  return Response.json({ ok: true });
}
