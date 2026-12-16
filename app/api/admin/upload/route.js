import fs from "node:fs";
import path from "node:path";
import { requireAdminApi } from "../../../../lib/auth";
import { slugifyText } from "../../../../lib/blog-utils";
import {
  getSupabaseAdmin,
  getSupabaseStorageBucket,
  hasSupabaseServiceConfig,
} from "../../../../lib/supabase-server";

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
// SVG is intentionally NOT allowed: it can contain scripts and lead to stored
// XSS when served inline. PNG/JPEG/WebP/GIF are raster and safe here.
const ALLOWED_TYPES = new Map([
  ["image/png", "png"],
  ["image/jpeg", "jpg"],
  ["image/webp", "webp"],
  ["image/gif", "gif"],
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

  // Production requires Supabase Storage for images (no writable local disk).
  // Local filesystem fallback is allowed ONLY in development.
  const isProduction = process.env.NODE_ENV === "production";
  if (isProduction && !hasSupabaseServiceConfig()) {
    return Response.json(
      { error: "Image storage is not configured for production. Set Supabase storage credentials." },
      { status: 501 },
    );
  }
  if (hasSupabaseServiceConfig()) {
    try {
      const supabase = getSupabaseAdmin();
      const bucket = getSupabaseStorageBucket();
      const storagePath = `blog/${safeName}`;
      const { error: uploadError } = await supabase.storage
        .from(bucket)
        .upload(storagePath, buffer, {
          contentType: file.type,
          upsert: false,
        });
      if (uploadError) throw uploadError;
      const { data } = supabase.storage.from(bucket).getPublicUrl(storagePath);
      return Response.json({
        url: data.publicUrl,
        filename: safeName,
        storage: "supabase",
      });
    } catch (error) {
      console.error("Supabase Storage upload failed:", error.message);
      return Response.json(
        { error: "Image upload failed. Please try again." },
        { status: 502 },
      );
    }
  }

  const uploadsDir = path.join(process.cwd(), "public", "uploads", "blog");
  fs.mkdirSync(uploadsDir, { recursive: true });
  fs.writeFileSync(path.join(uploadsDir, safeName), buffer);

  return Response.json({
    url: `/uploads/blog/${safeName}`,
    filename: safeName,
    storage: "local",
  });
}
