import fs from "node:fs";
import path from "node:path";

/**
 * Serve an uploaded image from the local uploads directory.
 *
 * Why not rely on /uploads/:path* directly?
 *   - Static files in public/ are resolved at build time; files uploaded at
 *     runtime (by /api/admin/upload) are not reliably served in production
 *     (e.g. serverless/Vercel, read-only filesystem).
 *   - This endpoint validates the filename and streams the file with a strict
 *     content type, so a user-supplied path can never escape the uploads dir.
 *
 * NOTE: The admin upload UI writes to this directory. With Supabase Storage
 * configured (SUPABASE_SERVICE_ROLE_KEY), /api/admin/upload writes to the
 * bucket and returns an absolute public URL instead of a local /uploads path.
 */

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads", "blog");
const CONTENT_TYPES = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
};

export async function GET(request, { params }) {
  const { file } = await params;

  // Reject path traversal: only a bare filename in the uploads dir is allowed.
  const safeFile = path.basename(String(file));
  if (safeFile !== String(file) || safeFile.length === 0) {
    return new Response("Not found", { status: 404 });
  }

  const ext = path.extname(safeFile).toLowerCase();
  const contentType = CONTENT_TYPES[ext];
  if (!contentType) {
    return new Response("Not found", { status: 404 });
  }

  const filePath = path.join(UPLOAD_DIR, safeFile);
  let stat;
  try {
    stat = fs.statSync(filePath);
  } catch {
    return new Response("Not found", { status: 404 });
  }
  if (!stat.isFile()) {
    return new Response("Not found", { status: 404 });
  }

  const body = fs.readFileSync(filePath);
  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": contentType,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "public, max-age=31536000, immutable",
      "Content-Disposition": `inline; filename="${safeFile}"`,
    },
  });
}
