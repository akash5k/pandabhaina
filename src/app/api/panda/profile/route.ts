import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import {
  getMasterNameMaps,
  parseNumberIdArray,
  resolveMasterNames,
} from "@/lib/panda-masters";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.userType !== "PANDA") {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const [panda, maps] = await Promise.all([
      prisma.user.findUnique({
        where: { id: Number(session.user.id) },
        select: {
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
      return NextResponse.json({ error: "Profile not found." }, { status: 404 });
    }

    return NextResponse.json({
      panda: {
        ...panda,
        pandaProfile: panda.pandaProfile
          ? resolveMasterNames(panda.pandaProfile, maps)
          : null,
      },
    });
  } catch (error) {
    console.error("GET /api/panda/profile error:", error);
    return NextResponse.json(
      { error: "Failed to load profile." },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.userType !== "PANDA") {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const body = await req.json();
    const userId = Number(session.user.id);

    const hasLanguageIds = Array.isArray(body.languageIds);
    const languageIds = hasLanguageIds
      ? parseNumberIdArray(body.languageIds)
      : [];
    const hasServiceIds = Array.isArray(body.serviceIds);
    const serviceIds = hasServiceIds
      ? parseNumberIdArray(body.serviceIds)
      : [];

    const panda = await prisma.user.update({
      where: { id: userId },
      data: {
        name: body.name ? String(body.name).trim() : undefined,
        phone: body.phone ? String(body.phone).trim() : undefined,
        city: body.city ? String(body.city).trim() : undefined,
        pandaProfile: {
          update: {
            experienceYears:
              body.experienceYears !== undefined
                ? Number(body.experienceYears) || 0
                : undefined,
            bio:
              body.bio !== undefined
                ? String(body.bio).trim() || null
                : undefined,
            imageUrl:
              body.imageUrl !== undefined
                ? String(body.imageUrl).trim() || null
                : undefined,
            ...(hasLanguageIds ? { languageIds } : {}),
            ...(hasServiceIds ? { serviceIds } : {}),
          },
        },
      },
      include: { pandaProfile: true },
    });

    return NextResponse.json({ panda });
  } catch (error) {
    console.error("PATCH /api/panda/profile error:", error);
    return NextResponse.json(
      { error: "Failed to update profile." },
      { status: 500 }
    );
  }
}
