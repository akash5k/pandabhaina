import { NextResponse } from "next/server";
import {
  getMasterNameMaps,
  parseNumberIdArray,
  resolveMasterNames,
} from "@/lib/panda-masters";
import { prisma } from "@/lib/prisma";
import { getPandaRatingMap } from "@/lib/reviews";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const city = searchParams.get("city");
    const ceremony = searchParams.get("ceremony");
    const category = searchParams.get("category");
    const language = searchParams.get("language");

    let ceremonyId: number | null = null;
    if (ceremony && ceremony !== "all") {
      const c = await prisma.ceremonyMaster.findFirst({
        where: {
          isActive: true,
          activeStatus: 1,
          OR: [{ name: ceremony }, { slug: ceremony }],
        },
        select: { id: true },
      });
      ceremonyId = c?.id ?? -1;
    }

    let categoryCeremonyIds: number[] | null = null;
    if (category && category !== "all") {
      const cat = await prisma.ceremonyCategoryMaster.findFirst({
        where: {
          isActive: true,
          activeStatus: 1,
          OR: [{ uuid: category }, { slug: category }, { name: category }],
        },
        include: {
          ceremonies: {
            where: { isActive: true, activeStatus: 1 },
            select: { id: true },
          },
        },
      });
      categoryCeremonyIds = cat ? cat.ceremonies.map((c) => c.id) : [];
    }

    let languageId: number | null = null;
    if (language && language !== "all") {
      const lang = await prisma.languageMaster.findFirst({
        where: {
          isActive: true,
          activeStatus: 1,
          OR: [{ name: language }, { slug: language }],
        },
        select: { id: true },
      });
      languageId = lang?.id ?? -1;
    }

    const [pandas, maps] = await Promise.all([
      prisma.user.findMany({
        where: {
          userType: "PANDA",
          status: "ACTIVE",
          activeStatus: 1,
          ...(city && city !== "all" ? { city } : {}),
          pandaProfile: {
            is: {
              activeStatus: 1,
            },
          },
        },
        orderBy: { createdAt: "desc" },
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
        },
      }),
      getMasterNameMaps(),
    ]);

    const filteredPandas = pandas.filter((p) => {
      if (!p.pandaProfile) return false;
      const pServices = parseNumberIdArray(p.pandaProfile.serviceIds);
      const pLanguages = parseNumberIdArray(p.pandaProfile.languageIds);
      if (ceremonyId !== null && !pServices.includes(ceremonyId)) {
        return false;
      }
      if (
        categoryCeremonyIds !== null &&
        !categoryCeremonyIds.some((id) => pServices.includes(id))
      ) {
        return false;
      }
      if (languageId !== null && !pLanguages.includes(languageId)) {
        return false;
      }
      return true;
    });

    const ratingMap = await getPandaRatingMap(filteredPandas.map((p) => p.id));
    const enriched = filteredPandas.map((p) => {
      const stats = ratingMap.get(p.id) ?? { rating: 0, reviewCount: 0 };
      return {
        ...p,
        pandaProfile: p.pandaProfile
          ? {
              ...resolveMasterNames(p.pandaProfile, maps),
              rating: stats.rating,
              reviewCount: stats.reviewCount,
            }
          : null,
      };
    });

    return NextResponse.json({ pandas: enriched });
  } catch (error) {
    console.error("GET /api/pandas error:", error);
    return NextResponse.json(
      { error: "Failed to load Pandas." },
      { status: 500 }
    );
  }
}
