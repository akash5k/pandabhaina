import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { generateSalt, hashPassword } from "@/lib/password";
import {
  getMasterNameMaps,
  parseNumberIdArray,
  resolveMasterNames,
} from "@/lib/panda-masters";
import { prisma } from "@/lib/prisma";
import { getPandaRatingMap } from "@/lib/reviews";
import { generateUniqueSlug } from "@/lib/slug";

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.userType !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const city = searchParams.get("city");
    const search = searchParams.get("search")?.trim();
    const page = Math.max(1, Number(searchParams.get("page") ?? 1) || 1);
    const limit = Math.min(
      100,
      Math.max(1, Number(searchParams.get("limit") ?? 10) || 10)
    );
    const sortByRaw = searchParams.get("sortBy") ?? "createdAt";
    const sortOrder = searchParams.get("sortOrder") === "asc" ? "asc" : "desc";

    const allowedSortFields = new Set(["name", "city", "status", "createdAt"]);
    const sortBy = allowedSortFields.has(sortByRaw) ? sortByRaw : "createdAt";

    const where = {
      userType: "PANDA" as const,
      ...(city && city !== "all" ? { city } : {}),
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: "insensitive" as const } },
              { city: { contains: search, mode: "insensitive" as const } },
              { email: { contains: search, mode: "insensitive" as const } },
              { phone: { contains: search, mode: "insensitive" as const } },
            ],
          }
        : {}),
    };

    const [total, pandas, maps] = await Promise.all([
      prisma.user.count({ where }),
      prisma.user.findMany({
        where,
        orderBy: { [sortBy]: sortOrder },
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          uuid: true,
          name: true,
          email: true,
          phone: true,
          city: true,
          status: true,
          activeStatus: true,
          createdAt: true,
          pandaProfile: true,
        },
      }),
      getMasterNameMaps(),
    ]);

    const ratingMap = await getPandaRatingMap(pandas.map((p) => p.id));
    const enriched = pandas.map((p) => {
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

    return NextResponse.json({
      pandas: enriched,
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    });
  } catch (error) {
    console.error("GET /api/admin/pandas error:", error);
    return NextResponse.json(
      { error: "Failed to load Pandas." },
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
    const name = String(body.name ?? "").trim();
    const phone = String(body.phone ?? "").trim();
    const city = String(body.city ?? "Puri").trim();
    const experienceYears = Number(body.experienceYears ?? 0) || 0;
    const status = String(body.status ?? "ACTIVE").toUpperCase();
    const languageIds = parseNumberIdArray(body.languageIds);
    const serviceIds = parseNumberIdArray(body.serviceIds);

    const email = String(
      body.email ?? `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now().toString(36)}@pandabhaina.in`
    )
      .trim()
      .toLowerCase();

    if (!name || !phone) {
      return NextResponse.json(
        { error: "Name and phone are required." },
        { status: 400 }
      );
    }

    const passwordSalt = generateSalt();
    const passwordHash = hashPassword(
      String(body.password ?? "Panda@123"),
      passwordSalt
    );
    const slug = await generateUniqueSlug(prisma.pandaProfile, name);
    const imageUrl = body.imageUrl
      ? String(body.imageUrl).trim()
      : null;

    const panda = await prisma.user.create({
      data: {
        name,
        email,
        phone,
        city,
        passwordSalt,
        passwordHash,
        userType: "PANDA",
        status:
          status === "PENDING_REVIEW" || status === "INACTIVE"
            ? status
            : "ACTIVE",
        pandaProfile: {
          create: {
            slug,
            experienceYears,
            languageIds,
            serviceIds,
            imageUrl,
          },
        },
      },
      include: { pandaProfile: true },
    });

    return NextResponse.json({ panda }, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/pandas error:", error);
    return NextResponse.json(
      { error: "Failed to create Panda." },
      { status: 500 }
    );
  }
}
