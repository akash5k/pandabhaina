import { NextResponse } from "next/server";
import { put } from "@vercel/blob";
import { MoveUploadFile, prepareUploadFile } from "@/utils/upload";

const ALLOWED_FOLDERS = new Set(["pandas"]);

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const folderRaw = String(formData.get("folder") ?? "pandas").trim();
    const folder = ALLOWED_FOLDERS.has(folderRaw) ? folderRaw : "pandas";

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Please select an image file." },
        { status: 400 }
      );
    }

    const useVercelBlob = Boolean(
      process.env.BLOB_READ_WRITE_TOKEN ||
        process.env.BLOB_STORE_ID ||
        process.env.VERCEL
    );

    if (useVercelBlob) {
      const { fileName, buffer, contentType } = await prepareUploadFile(
        file,
        "image"
      );
      const blob = await put(`${folder}/${fileName}`, buffer, {
        access: "public",
        contentType,
      });
      return NextResponse.json(
        { url: blob.url, fileName },
        { status: 201 }
      );
    }

    const fileName = await MoveUploadFile(file, folder, "image");
    const url = `/uploads/${folder}/${fileName}`;

    return NextResponse.json({ url, fileName }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: (error as Error).message || "Image upload failed." },
      { status: 400 }
    );
  }
}
