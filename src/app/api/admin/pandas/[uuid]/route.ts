import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import {
  getMasterNameMaps,
  parseNumberIdArray,
  resolveMasterNames,
} from "@/lib/panda-masters";
import { prisma } from "@/lib/prisma";
import { getPandaRatingMap } from "@/lib/reviews";

export async function GET(
  _req: Request,
  context: { params: Promise<{ uuid: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.userType !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const { uuid } = await context.params;
    const [panda, maps] = await Promise.all([
      prisma.user.findFirst({
        where: { uuid, userType: "PANDA" },
        select: {
          id: true,
          uuid: true,
          name: true,
          email: true,
          phone: true,
          city: true,
          status: true,
          pandaProfile: true,
        },
      }),
      getMasterNameMaps(),
    ]);

    if (!panda) {
      return NextResponse.json({ error: "Panda not found." }, { status: 404 });
    }

    const ratingMap = await getPandaRatingMap([panda.id]);
    const stats = ratingMap.get(panda.id) ?? { rating: 0, reviewCount: 0 };

    return NextResponse.json({
      panda: {
        ...panda,
        pandaProfile: panda.pandaProfile
          ? {
              ...resolveMasterNames(panda.pandaProfile, maps),
              rating: stats.rating,
              reviewCount: stats.reviewCount,
            }
          : null,
      },
    });
  } catch (error) {
    console.error("GET /api/admin/pandas/[uuid] error:", error);
    return NextResponse.json(
      { error: "Failed to load Panda." },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ uuid: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.userType !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const { uuid } = await context.params;
    const body = await req.json();

    const existing = await prisma.user.findFirst({
      where: { uuid, userType: "PANDA" },
      select: { id: true },
    });

    if (!existing) {
      return NextResponse.json({ error: "Panda not found." }, { status: 404 });
    }

    const hasLanguageIds = Array.isArray(body.languageIds);
    const languageIds = hasLanguageIds
      ? parseNumberIdArray(body.languageIds)
      : [];
    const hasServiceIds = Array.isArray(body.serviceIds);
    const serviceIds = hasServiceIds
      ? parseNumberIdArray(body.serviceIds)
      : [];

    const status = String(body.status ?? "ACTIVE").toUpperCase();
    const validStatus =
      status === "PENDING_REVIEW" || status === "INACTIVE"
        ? status
        : "ACTIVE";

    const panda = await prisma.user.update({
      where: { id: existing.id },
      data: {
        name: body.name ? String(body.name).trim() : undefined,
        phone: body.phone ? String(body.phone).trim() : undefined,
        city: body.city ? String(body.city).trim() : undefined,
        status: validStatus,
        pandaProfile: {
          update: {
            experienceYears:
              body.experienceYears !== undefined
                ? Number(body.experienceYears) || 0
                : undefined,
            ...(hasLanguageIds ? { languageIds } : {}),
            ...(hasServiceIds ? { serviceIds } : {}),
            ...(body.imageUrl !== undefined
              ? { imageUrl: String(body.imageUrl).trim() || null }
              : {}),
          },
        },
      },
      include: { pandaProfile: true },
    });

    const ratingMap = await getPandaRatingMap([panda.id]);
    const stats = ratingMap.get(panda.id) ?? { rating: 0, reviewCount: 0 };

    return NextResponse.json({
      panda: {
        ...panda,
        pandaProfile: panda.pandaProfile
          ? {
              ...panda.pandaProfile,
              rating: stats.rating,
              reviewCount: stats.reviewCount,
            }
          : null,
      },
    });
  } catch (error) {
    console.error("PATCH /api/admin/pandas/[uuid] error:", error);
    return NextResponse.json(
      { error: "Failed to update Panda." },
      { status: 500 }
    );
  }
}
