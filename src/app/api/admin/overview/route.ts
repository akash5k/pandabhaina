import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getPandaRatingMap } from "@/lib/reviews";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.userType !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const fourteenDaysAgo = new Date();
    fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 13);
    fourteenDaysAgo.setHours(0, 0, 0, 0);

    const [
      registeredPandas,
      pendingPandas,
      activeDevotees,
      statusGroups,
      recentCreatedBookings,
      topPandaUsers,
      ceremonyGroups,
      ceremonyMasters,
      recentBookings,
      newInquiries,
      ratingAgg,
      cityGroups,
      slotGroups,
    ] = await Promise.all([
      prisma.user.count({ where: { userType: "PANDA" } }),
      prisma.user.count({
        where: { userType: "PANDA", status: "PENDING_REVIEW" },
      }),
      prisma.user.count({ where: { userType: "END_USER", status: "ACTIVE" } }),
      prisma.bookingRequest.groupBy({
        by: ["status"],
        _count: { _all: true },
      }),
      prisma.bookingRequest.findMany({
        where: { createdAt: { gte: fourteenDaysAgo } },
        select: { createdAt: true, status: true },
      }),
      prisma.user.findMany({
        where: { userType: "PANDA" },
        select: {
          id: true,
          uuid: true,
          name: true,
          city: true,
          _count: { select: { pandaBookings: true } },
        },
        orderBy: { pandaBookings: { _count: "desc" } },
        take: 5,
      }),
      prisma.bookingRequest.groupBy({
        by: ["ceremony"],
        _count: { _all: true },
      }),
      prisma.ceremonyMaster.findMany({
        select: {
          name: true,
          category: { select: { name: true } },
        },
      }),
      prisma.bookingRequest.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        include: {
          panda: { select: { name: true } },
        },
      }),
      prisma.contactInquiry.count({ where: { status: "NEW" } }),
      prisma.pandaReview.aggregate({
        where: { status: "APPROVED", activeStatus: 1 },
        _avg: { rating: true },
      }),
      prisma.bookingRequest.groupBy({
        by: ["city"],
        _count: { _all: true },
      }),
      prisma.bookingRequest.groupBy({
        by: ["slotLabel"],
        _count: { _all: true },
      }),
    ]);

    const statusMap = new Map<string, number>();
    for (const g of statusGroups) {
      statusMap.set(g.status, g._count._all);
    }

    const pendingBookings = statusMap.get("PENDING") ?? 0;
    const confirmedBookings = statusMap.get("CONFIRMED") ?? 0;
    const completedPujas = statusMap.get("COMPLETED") ?? 0;
    const cancelledBookings = statusMap.get("CANCELLED") ?? 0;
    const totalBookings =
      pendingBookings + confirmedBookings + completedPujas + cancelledBookings;

    const bookingStatusStats = [
      { status: "PENDING", label: "Pending", count: pendingBookings, fill: "#C59B43" },
      { status: "CONFIRMED", label: "Confirmed", count: confirmedBookings, fill: "#942E00" },
      { status: "COMPLETED", label: "Completed", count: completedPujas, fill: "#4A1C1A" },
      { status: "CANCELLED", label: "Cancelled", count: cancelledBookings, fill: "#8C7168" },
    ];

    // Day-wise booking stats (last 14 days)
    const dailyMap = new Map<
      string,
      { date: string; total: number; confirmed: number; pending: number }
    >();
    for (let i = 0; i < 14; i++) {
      const d = new Date(fourteenDaysAgo);
      d.setDate(fourteenDaysAgo.getDate() + i);
      const key = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
      });
      dailyMap.set(key, { date: label, total: 0, confirmed: 0, pending: 0 });
    }
    for (const b of recentCreatedBookings) {
      const key = b.createdAt.toISOString().slice(0, 10);
      const bucket = dailyMap.get(key);
      if (bucket) {
        bucket.total += 1;
        if (b.status === "CONFIRMED" || b.status === "COMPLETED") {
          bucket.confirmed += 1;
        } else if (b.status === "PENDING") {
          bucket.pending += 1;
        }
      }
    }
    const dailyBookings = Array.from(dailyMap.values());

    const topPandaRatingMap = await getPandaRatingMap(
      topPandaUsers.map((p) => p.id)
    );
    const topPandas = topPandaUsers.map((p) => ({
      uuid: p.uuid,
      name: p.name,
      city: p.city ?? "Odisha",
      bookings: p._count.pandaBookings,
      rating: topPandaRatingMap.get(p.id)?.rating ?? 0,
    }));

    const ceremonyToCategory = new Map<string, string>();
    for (const cm of ceremonyMasters) {
      ceremonyToCategory.set(cm.name, cm.category?.name ?? "Other");
    }

    const categoryTotals = new Map<string, number>();
    for (const cg of ceremonyGroups) {
      const catName = ceremonyToCategory.get(cg.ceremony) ?? "Other";
      categoryTotals.set(
        catName,
        (categoryTotals.get(catName) ?? 0) + cg._count._all
      );
    }

    const topCategories = Array.from(categoryTotals.entries())
      .map(([category, bookings]) => ({ category, bookings }))
      .sort((a, b) => b.bookings - a.bookings)
      .slice(0, 6);

    const topCeremonies = ceremonyGroups
      .map((cg) => ({ ceremony: cg.ceremony, bookings: cg._count._all }))
      .sort((a, b) => b.bookings - a.bookings)
      .slice(0, 6);

    const cityStats = cityGroups
      .map((cg) => ({ city: cg.city, bookings: cg._count._all }))
      .sort((a, b) => b.bookings - a.bookings)
      .slice(0, 6);

    const slotStats = slotGroups
      .map((sg) => ({
        slot: sg.slotLabel ? sg.slotLabel.split(" (")[0] : "Anytime",
        bookings: sg._count._all,
      }))
      .sort((a, b) => b.bookings - a.bookings)
      .slice(0, 5);

    const avgPandaRating = Number((ratingAgg._avg.rating ?? 0).toFixed(1));

    return NextResponse.json({
      kpis: {
        registeredPandas,
        pendingPandas,
        activeDevotees,
        pendingBookings,
        confirmedBookings,
        completedPujas,
        totalBookings,
        newInquiries,
        avgPandaRating,
      },
      bookingStatusStats,
      dailyBookings,
      topPandas,
      topCategories,
      topCeremonies,
      cityStats,
      slotStats,
      recentBookings,
    });
  } catch (error) {
    console.error("GET /api/admin/overview error:", error);
    return NextResponse.json(
      { error: "Failed to load admin overview." },
      { status: 500 }
    );
  }
}
