import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const [categories, ceremonies, locations, slots, languages] = await Promise.all([
      prisma.ceremonyCategoryMaster.findMany({
        where: { isActive: true, activeStatus: 1 },
        orderBy: [{ displayOrder: "asc" }, { id: "asc" }],
        select: {
          id: true,
          uuid: true,
          name: true,
          slug: true,
          description: true,
          ceremonies: {
            where: { isActive: true, activeStatus: 1 },
            orderBy: [{ displayOrder: "asc" }, { id: "asc" }],
            select: {
              id: true,
              uuid: true,
              name: true,
              slug: true,
              description: true,
            },
          },
        },
      }),
      prisma.ceremonyMaster.findMany({
        where: { isActive: true, activeStatus: 1 },
        orderBy: [{ displayOrder: "asc" }, { id: "asc" }],
        select: {
          id: true,
          uuid: true,
          name: true,
          slug: true,
          description: true,
          samagriList: true,
          suggestedDakshina: true,
          category: {
            select: { uuid: true, name: true, slug: true },
          },
        },
      }),
      prisma.locationMaster.findMany({
        where: { isActive: true, activeStatus: 1 },
        orderBy: [{ displayOrder: "asc" }, { id: "asc" }],
        select: { id: true, uuid: true, name: true, slug: true, district: true },
      }),
      prisma.bookingSlotMaster.findMany({
        where: { isActive: true, activeStatus: 1 },
        orderBy: [{ displayOrder: "asc" }, { id: "asc" }],
        select: {
          id: true,
          uuid: true,
          label: true,
          startTime: true,
          endTime: true,
        },
      }),
      prisma.languageMaster.findMany({
        where: { isActive: true, activeStatus: 1 },
        orderBy: [{ displayOrder: "asc" }, { id: "asc" }],
        select: { id: true, uuid: true, name: true, slug: true },
      }),
    ]);

    return NextResponse.json({
      categories,
      ceremonies,
      locations,
      slots,
      languages,
    });
  } catch (error) {
    console.error("GET /api/masters error:", error);
    return NextResponse.json(
      { error: "Failed to load master options." },
      { status: 500 }
    );
  }
}
