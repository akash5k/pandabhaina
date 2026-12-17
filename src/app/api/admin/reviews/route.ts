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
    const status = searchParams.get("status");
    const search = searchParams.get("search")?.trim();
    const page = Math.max(1, Number(searchParams.get("page") ?? 1) || 1);
    const limit = Math.min(
      100,
      Math.max(1, Number(searchParams.get("limit") ?? 10) || 10)
    );
    const sortByRaw = searchParams.get("sortBy") ?? "createdAt";
    const sortOrder = searchParams.get("sortOrder") === "asc" ? "asc" : "desc";

    const allowedSort = new Set([
      "reviewerName",
      "ceremony",
      "rating",
      "status",
      "createdAt",
    ]);
    const sortBy = allowedSort.has(sortByRaw) ? sortByRaw : "createdAt";

    const where = {
      ...(status && status !== "all"
        ? { status: status as "PENDING" | "APPROVED" | "REJECTED" }
        : {}),
      ...(search
        ? {
            OR: [
              { reviewerName: { contains: search, mode: "insensitive" as const } },
              { ceremony: { contains: search, mode: "insensitive" as const } },
              { city: { contains: search, mode: "insensitive" as const } },
              { comment: { contains: search, mode: "insensitive" as const } },
              {
                panda: {
                  is: {
                    name: { contains: search, mode: "insensitive" as const },
                  },
                },
              },
            ],
          }
        : {}),
    };

    const [total, items] = await Promise.all([
      prisma.pandaReview.count({ where }),
      prisma.pandaReview.findMany({
        where,
        orderBy: { [sortBy]: sortOrder },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          panda: {
            select: { uuid: true, name: true, city: true },
          },
        },
      }),
    ]);

    return NextResponse.json({ items, total, page, limit });
  } catch (error) {
    console.error("GET /api/admin/reviews error:", error);
    return NextResponse.json(
      { error: "Failed to load reviews." },
      { status: 500 }
    );
  }
}
