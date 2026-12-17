import { NextResponse } from "next/server";
import { getMasterNameMaps, resolveMasterNames } from "@/lib/panda-masters";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: Request,
  context: { params: Promise<{ uuid: string }> }
) {
  try {
    const { uuid: identifier } = await context.params;

    const [panda, maps] = await Promise.all([
      prisma.user.findFirst({
        where: {
          userType: "PANDA",
          status: "ACTIVE",
          activeStatus: 1,
          pandaProfile: { is: { activeStatus: 1 } },
          OR: [
            { uuid: identifier },
            { pandaProfile: { is: { slug: identifier } } },
          ],
        },
        select: {
          id: true,
          uuid: true,
          name: true,
          city: true,
          status: true,
          pandaProfile: {
            select: {
              slug: true,
              experienceYears: true,
              languageIds: true,
              serviceIds: true,
              bio: true,
              imageUrl: true,
            },
          },
          reviewsReceived: {
            where: { status: "APPROVED", activeStatus: 1 },
            orderBy: { createdAt: "desc" },
            select: {
              id: true,
              uuid: true,
              reviewerName: true,
              ceremony: true,
              city: true,
              rating: true,
              comment: true,
              createdAt: true,
            },
          },
        },
      }),
      getMasterNameMaps(),
    ]);

    if (!panda || !panda.pandaProfile) {
      return NextResponse.json({ error: "Panda not found." }, { status: 404 });
    }

    const reviewCount = panda.reviewsReceived.length;
    const rating = reviewCount
      ? Number(
          (
            panda.reviewsReceived.reduce((sum, r) => sum + r.rating, 0) /
            reviewCount
          ).toFixed(1)
        )
      : 0;

    return NextResponse.json({
      panda: {
        ...panda,
        pandaProfile: {
          ...resolveMasterNames(panda.pandaProfile, maps),
          rating,
          reviewCount,
        },
      },
    });
  } catch (error) {
    console.error("GET /api/pandas/[uuid] error:", error);
    return NextResponse.json(
      { error: "Failed to load Panda details." },
      { status: 500 }
    );
  }
}
