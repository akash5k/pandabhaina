import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

type MasterType = "categories" | "ceremonies" | "locations" | "slots" | "languages";

export async function PATCH(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.userType !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const body = await req.json();
    const type = String(body.type ?? "") as MasterType;
    const orderedUuids: string[] = Array.isArray(body.orderedUuids)
      ? body.orderedUuids.map((u: unknown) => String(u).trim()).filter(Boolean)
      : [];
    const offset = Math.max(0, Number(body.offset ?? 0) || 0);

    if (!orderedUuids.length) {
      return NextResponse.json(
        { error: "orderedUuids array is required." },
        { status: 400 }
      );
    }

    if (
      type !== "categories" &&
      type !== "ceremonies" &&
      type !== "locations" &&
      type !== "slots" &&
      type !== "languages"
    ) {
      return NextResponse.json(
        { error: "Invalid master type." },
        { status: 400 }
      );
    }

    await prisma.$transaction(
      orderedUuids.map((uuid, idx) => {
        const displayOrder = offset + idx + 1;
        if (type === "categories") {
          return prisma.ceremonyCategoryMaster.update({
            where: { uuid },
            data: { displayOrder },
          });
        }
        if (type === "ceremonies") {
          return prisma.ceremonyMaster.update({
            where: { uuid },
            data: { displayOrder },
          });
        }
        if (type === "locations") {
          return prisma.locationMaster.update({
            where: { uuid },
            data: { displayOrder },
          });
        }
        if (type === "languages") {
          return prisma.languageMaster.update({
            where: { uuid },
            data: { displayOrder },
          });
        }
        return prisma.bookingSlotMaster.update({
          where: { uuid },
          data: { displayOrder },
        });
      })
    );

    return NextResponse.json({ reordered: true });
  } catch (error) {
    console.error("PATCH /api/admin/masters/reorder error:", error);
    return NextResponse.json(
      { error: "Failed to save display order." },
      { status: 500 }
    );
  }
}
