import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const UPLOADS_ROOT = process.env.BASE_UPLOAD_PATH
  ? path.resolve(/*turbopackIgnore: true*/ process.cwd(), process.env.BASE_UPLOAD_PATH)
  : path.resolve(process.cwd(), "public", "uploads");

const ALLOWED_MIME_TYPES: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".avif": "image/avif",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".pdf": "application/pdf",
  ".xls": "application/vnd.ms-excel",
  ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
};

const SECURITY_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "Content-Security-Policy":
    "default-src 'none'; style-src 'unsafe-inline'; sandbox",
  "X-Frame-Options": "DENY",
  "X-XSS-Protection": "1; mode=block",
  "Referrer-Policy": "strict-origin-when-cross-origin",
};

function errorResponse(status: number, message: string) {
  return new NextResponse(message, {
    status,
    headers: SECURITY_HEADERS,
  });
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ path: string[] }> }
) {
  try {
    const { path: pathSegments } = await params;

    if (!pathSegments || pathSegments.length === 0) {
      return errorResponse(404, "Not Found");
    }

    for (const segment of pathSegments) {
      if (
        segment.includes("\0") ||
        segment.includes("%00") ||
        segment.includes("..") ||
        segment.startsWith(".")
      ) {
        return errorResponse(400, "Bad Request: Invalid path segment");
      }
    }

    const relativePath = path.join(...pathSegments);
    const filePath = path.resolve(UPLOADS_ROOT, relativePath);

    if (
      filePath !== UPLOADS_ROOT &&
      !filePath.startsWith(UPLOADS_ROOT + path.sep)
    ) {
      return errorResponse(403, "Forbidden: Invalid path");
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = ALLOWED_MIME_TYPES[ext];
    if (!contentType) {
      return errorResponse(403, "Forbidden: Unsupported file type");
    }

    if (!fs.existsSync(filePath)) {
      return errorResponse(404, "Not Found");
    }

    const stat = fs.statSync(filePath);
    if (!stat.isFile()) {
      return errorResponse(404, "Not Found");
    }

    const fileBuffer = fs.readFileSync(filePath);

    return new NextResponse(fileBuffer, {
      status: 200,
      headers: {
        ...SECURITY_HEADERS,
        "Content-Type": contentType,
        "Content-Length": stat.size.toString(),
        "Content-Disposition": "inline",
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch (error) {
    console.error("GET /uploads/[...path] error:", error);
    return errorResponse(500, "Internal Server Error");
  }
}
