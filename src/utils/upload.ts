import { writeFile, mkdir } from "fs/promises";
import path from "path";

const BASE_UPLOAD_PATH = process.env.BASE_UPLOAD_PATH
  ? path.resolve(/*turbopackIgnore: true*/ process.cwd(), process.env.BASE_UPLOAD_PATH)
  : path.resolve(process.cwd(), "public", "uploads");

const FILE_TYPES = {
  image: {
    extensions: [".png", ".jpg", ".jpeg"],
    mime: ["image/png", "image/jpeg"],
  },
  document: {
    extensions: [".pdf"],
    mime: ["application/pdf"],
  },
  excel: {
    extensions: [".xls", ".xlsx"],
    mime: [
      "application/vnd.ms-excel",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    ],
  },
  any: {
    extensions: [".png", ".jpg", ".jpeg", ".pdf", ".xls", ".xlsx"],
    mime: [
      "image/png",
      "image/jpeg",
      "application/pdf",
      "application/vnd.ms-excel",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    ],
  },
};

const MAX_FILE_SIZE = 10 * 1024 * 1024;

export type UploadCategory = "image" | "document" | "excel" | "any";

export async function prepareUploadFile(
  file: File,
  category: UploadCategory
): Promise<{ fileName: string; buffer: Buffer; contentType: string }> {
  if (!file) throw new Error("No file provided");

  const allowed = FILE_TYPES[category];
  if (!allowed) throw new Error("Invalid category specified");

  const parts = file.name.split(".");
  if (parts.length > 2) {
    throw new Error("File name cannot contain multiple extensions.");
  }

  const ext = path.extname(file.name).toLowerCase();
  if (!allowed.extensions.includes(ext)) {
    throw new Error(
      `Invalid file type. Allowed: ${allowed.extensions.join(", ")}`
    );
  }

  if (!allowed.mime.includes(file.type)) {
    throw new Error(
      `Invalid MIME type. Got: ${file.type}, Allowed: ${allowed.mime.join(", ")}`
    );
  }

  const bytes = await file.arrayBuffer();
  if (bytes.byteLength > MAX_FILE_SIZE) {
    throw new Error("File size exceeds 10 MB limit.");
  }

  const randomNum = Math.floor(10000 + Math.random() * 90000);
  const safeBaseName = path
    .basename(file.name, ext)
    .replace(/[^a-z0-9_\-]/gi, "_");
  const fileName = `${randomNum}_${safeBaseName}${ext}`;

  return {
    fileName,
    buffer: Buffer.from(bytes),
    contentType: file.type,
  };
}

/**
 * Common file upload handler for local disk storage.
 * @param file - File object (from FormData)
 * @param relativePath - path after base folder (e.g., "pandas")
 * @param category - "image" | "document" | "excel" | "any"
 * @returns created file name if successful
 */
export async function MoveUploadFile(
  file: File,
  relativePath: string,
  category: UploadCategory
): Promise<string> {
  if (!relativePath) throw new Error("Upload path is required");

  const { fileName, buffer } = await prepareUploadFile(file, category);
  const uploadDir = path.resolve(BASE_UPLOAD_PATH, relativePath);

  if (
    uploadDir !== BASE_UPLOAD_PATH &&
    !uploadDir.startsWith(BASE_UPLOAD_PATH + path.sep)
  ) {
    throw new Error("Invalid upload path.");
  }

  await mkdir(uploadDir, { recursive: true });
  const filePath = path.join(uploadDir, fileName);

  try {
    await writeFile(filePath, buffer);
  } catch (err) {
    throw new Error(`Failed to write/move file: ${(err as Error).message}`);
  }

  return fileName;
}
