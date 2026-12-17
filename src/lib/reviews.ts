import { prisma } from "@/lib/prisma";

export interface PandaRatingStats {
  rating: number;
  reviewCount: number;
}

/**
 * Compute reviewed rating average and count from approved, active PandaReview records.
 */
export async function getPandaRatingMap(
  pandaIds: number[]
): Promise<Map<number, PandaRatingStats>> {
  const result = new Map<number, PandaRatingStats>();
  if (!pandaIds.length) return result;

  const grouped = await prisma.pandaReview.groupBy({
    by: ["pandaId"],
    where: {
      pandaId: { in: pandaIds },
      status: "APPROVED",
      activeStatus: 1,
    },
    _avg: { rating: true },
    _count: { _all: true },
  });

  for (const row of grouped) {
    result.set(row.pandaId, {
      rating: Number((row._avg.rating ?? 0).toFixed(1)),
      reviewCount: row._count._all,
    });
  }

  return result;
}
