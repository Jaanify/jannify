import fs from "node:fs";
import path from "node:path";
import { requireAdminApi } from "../../../lib/auth";
import { slugifyText } from "../../../lib/blog-utils";

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = new Map([
  ["image/png", "png"],
  ["image/jpeg", "jpg"],
  ["image/webp", "webp"],
  ["image/gif", "gif"],
  ["image/svg+xml", "svg"],
]);

export async function POST(request) {
  const { errorResponse } = await requireAdminApi("blogs");
  if (errorResponse) return errorResponse;

  let formData;
  try {
    formData = await request.formData();
  } catch {
    return Response.json({ error: "Invalid upload request." }, { status: 400 });
  }

  const file = formData.get("file");
  if (!file || typeof file.arrayBuffer !== "function") {
    return Response.json({ error: "No image file provided." }, { status: 400 });
  }

  const ext = ALLOWED_TYPES.get(file.type);
  if (!ext) {
    return Response.json(
      { error: "Only PNG, JPG, WEBP, GIF, and SVG images are supported." },
      { status: 400 },
    );
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    return Response.json(
      { error: "Image must be 5 MB or smaller." },
      { status: 400 },
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const originalBase = path.basename(file.name || "image", path.extname(file.name || ""));
  const safeName = `${Date.now()}-${slugifyText(originalBase) || "upload"}.${ext}`;
  const uploadsDir = path.join(process.cwd(), "public", "uploads", "blog");
  fs.mkdirSync(uploadsDir, { recursive: true });
  fs.writeFileSync(path.join(uploadsDir, safeName), buffer);

  return Response.json({
    url: `/uploads/blog/${safeName}`,
    filename: safeName,
  });
}
