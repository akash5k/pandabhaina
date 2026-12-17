import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const userId = Number(session.user.id);
    const [bookings, myReviews] = await Promise.all([
      prisma.bookingRequest.findMany({
        where: { devoteeId: userId, activeStatus: 1 },
        orderBy: { createdAt: "desc" },
        include: {
          panda: {
            select: {
              uuid: true,
              name: true,
              city: true,
            },
          },
        },
      }),
      prisma.pandaReview.findMany({
        where: { reviewerId: userId },
        select: { pandaId: true },
      }),
    ]);

    const reviewedPandaIds = new Set(myReviews.map((r) => r.pandaId));
    const enriched = bookings.map((b) => ({
      ...b,
      hasReviewed: b.pandaId ? reviewedPandaIds.has(b.pandaId) : false,
    }));

    return NextResponse.json({ bookings: enriched });
  } catch (error) {
    console.error("GET /api/bookings error:", error);
    return NextResponse.json(
      { error: "Failed to load bookings." },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    const body = await req.json();

    const pandaUuid = body.pandaUuid ? String(body.pandaUuid).trim() : null;
    const slotUuid = body.slotUuid ? String(body.slotUuid).trim() : null;
    const ceremony = String(body.ceremony ?? "").trim();
    const preferredDateRaw = String(body.preferredDate ?? "").trim();
    const devoteeName = String(
      body.devoteeName ?? session?.user?.name ?? ""
    ).trim();
    const devoteePhone = body.devoteePhone
      ? String(body.devoteePhone).trim()
      : null;
    const city = String(body.city ?? "Odisha").trim();
    const notes = body.notes ? String(body.notes).trim() : null;

    if (!ceremony || !preferredDateRaw || !devoteeName) {
      return NextResponse.json(
        { error: "Ceremony, preferred date, and your name are required." },
        { status: 400 }
      );
    }

    const preferredDate = new Date(preferredDateRaw);
    if (Number.isNaN(preferredDate.getTime())) {
      return NextResponse.json(
        { error: "Invalid preferred date." },
        { status: 400 }
      );
    }

    let pandaId: number | null = null;
    if (pandaUuid) {
      const panda = await prisma.user.findFirst({
        where: { uuid: pandaUuid, userType: "PANDA" },
        select: { id: true },
      });
      if (!panda) {
        return NextResponse.json(
          { error: "Selected Panda not found." },
          { status: 404 }
        );
      }
      pandaId = panda.id;
    }

    let slotId: number | null = null;
    let slotLabel: string | null = null;
    if (slotUuid) {
      const slot = await prisma.bookingSlotMaster.findUnique({
        where: { uuid: slotUuid },
        select: { id: true, label: true, startTime: true, endTime: true },
      });
      if (slot) {
        slotId = slot.id;
        slotLabel = `${slot.label} (${slot.startTime} - ${slot.endTime})`;
      }
    }

    const devoteeId = session?.user?.id ? Number(session.user.id) : null;

    const booking = await prisma.bookingRequest.create({
      data: {
        devoteeName,
        devoteePhone,
        city,
        ceremony,
        preferredDate,
        slotId,
        slotLabel,
        notes,
        status: "PENDING",
        pandaId,
        devoteeId,
      },
    });

    return NextResponse.json({ booking }, { status: 201 });
  } catch (error) {
    console.error("POST /api/bookings error:", error);
    return NextResponse.json(
      { error: "Failed to submit booking request." },
      { status: 500 }
    );
  }
}
