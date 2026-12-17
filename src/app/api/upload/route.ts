import { NextResponse } from "next/server";
import { MoveUploadFile } from "@/utils/upload";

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
