import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const name = String(body.name ?? "").trim();
    const contactInfo = String(body.contactInfo ?? "").trim();
    const message = String(body.message ?? "").trim();

    if (!name || !contactInfo || !message) {
      return NextResponse.json(
        { error: "Name, contact info, and message are required." },
        { status: 400 }
      );
    }

    const inquiry = await prisma.contactInquiry.create({
      data: { name, contactInfo, message },
    });

    return NextResponse.json({ inquiry }, { status: 201 });
  } catch (error) {
    console.error("POST /api/contact error:", error);
    return NextResponse.json(
      { error: "Failed to send message." },
      { status: 500 }
    );
  }
}
