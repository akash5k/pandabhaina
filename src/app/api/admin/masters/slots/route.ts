import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.userType !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search")?.trim();
    const page = Math.max(1, Number(searchParams.get("page") ?? 1) || 1);
    const limit = Math.min(
      100,
      Math.max(1, Number(searchParams.get("limit") ?? 10) || 10)
    );
    const sortByRaw = searchParams.get("sortBy") ?? "displayOrder";
    const sortOrder = searchParams.get("sortOrder") === "desc" ? "desc" : "asc";
    const allowedSort = new Set([
      "displayOrder",
      "label",
      "startTime",
      "endTime",
      "isActive",
      "id",
    ]);
    const sortBy = allowedSort.has(sortByRaw) ? sortByRaw : "displayOrder";

    const where = search
      ? {
          OR: [
            { label: { contains: search, mode: "insensitive" as const } },
            { startTime: { contains: search, mode: "insensitive" as const } },
            { endTime: { contains: search, mode: "insensitive" as const } },
          ],
        }
      : {};

    const [total, items] = await Promise.all([
      prisma.bookingSlotMaster.count({ where }),
      prisma.bookingSlotMaster.findMany({
        where,
        orderBy: { [sortBy]: sortOrder },
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);

    return NextResponse.json({ items, total, page, limit });
  } catch (error) {
    console.error("GET /api/admin/masters/slots error:", error);
    return NextResponse.json(
      { error: "Failed to load booking slots." },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.userType !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const body = await req.json();
    const label = String(body.label ?? "").trim();
    const startTime = String(body.startTime ?? "").trim();
    const endTime = String(body.endTime ?? "").trim();
    const isActive = body.isActive !== undefined ? Boolean(body.isActive) : true;

    if (!label || !startTime || !endTime) {
      return NextResponse.json(
        { error: "Label, start time, and end time are required." },
        { status: 400 }
      );
    }

    const item = await prisma.bookingSlotMaster.create({
      data: { label, startTime, endTime, isActive, activeStatus: isActive ? 1 : 0 },
    });

    return NextResponse.json({ item }, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/masters/slots error:", error);
    return NextResponse.json(
      { error: "Failed to create booking slot." },
      { status: 500 }
    );
  }
}
