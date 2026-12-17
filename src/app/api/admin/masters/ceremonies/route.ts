import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateUniqueSlug } from "@/lib/slug";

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
    const allowedSort = new Set(["displayOrder", "name", "isActive", "createdAt"]);
    const sortBy = allowedSort.has(sortByRaw) ? sortByRaw : "displayOrder";

    const where = search
      ? {
          OR: [
            { name: { contains: search, mode: "insensitive" as const } },
            {
              description: { contains: search, mode: "insensitive" as const },
            },
          ],
        }
      : {};

    const [total, items] = await Promise.all([
      prisma.ceremonyMaster.count({ where }),
      prisma.ceremonyMaster.findMany({
        where,
        orderBy: { [sortBy]: sortOrder },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          category: { select: { id: true, uuid: true, name: true } },
        },
      }),
    ]);

    return NextResponse.json({ items, total, page, limit });
  } catch (error) {
    console.error("GET /api/admin/masters/ceremonies error:", error);
    return NextResponse.json(
      { error: "Failed to load ceremonies." },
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
    const description = body.description
      ? String(body.description).trim()
      : null;
    const isActive = body.isActive !== undefined ? Boolean(body.isActive) : true;
    const categoryUuid = body.categoryUuid
      ? String(body.categoryUuid).trim()
      : null;
    const suggestedDakshina = body.suggestedDakshina
      ? Number(body.suggestedDakshina) || null
      : null;
    const samagriList = Array.isArray(body.samagriList)
      ? body.samagriList.map((s: unknown) => String(s).trim()).filter(Boolean)
      : String(body.samagriList ?? "")
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);

    if (!name) {
      return NextResponse.json(
        { error: "Ceremony name is required." },
        { status: 400 }
      );
    }

    let categoryId: number | null = null;
    if (categoryUuid) {
      const cat = await prisma.ceremonyCategoryMaster.findUnique({
        where: { uuid: categoryUuid },
        select: { id: true },
      });
      categoryId = cat?.id ?? null;
    }

    const slug = await generateUniqueSlug(prisma.ceremonyMaster, name);
    const item = await prisma.ceremonyMaster.create({
      data: {
        name,
        slug,
        description,
        samagriList,
        suggestedDakshina,
        categoryId,
        isActive,
        activeStatus: isActive ? 1 : 0,
      },
      include: {
        category: { select: { id: true, uuid: true, name: true } },
      },
    });

    return NextResponse.json({ item }, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/masters/ceremonies error:", error);
    return NextResponse.json(
      { error: "Failed to create ceremony." },
      { status: 500 }
    );
  }
}
