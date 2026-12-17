import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const body = await req.json();
    const bookingUuid = String(body.bookingUuid ?? "").trim();
    const pandaUuid = String(body.pandaUuid ?? "").trim();
    const rating = Math.min(5, Math.max(1, Number(body.rating ?? 5) || 5));
    const comment = String(body.comment ?? "").trim();

    if (!comment) {
      return NextResponse.json(
        { error: "Please write a short review comment." },
        { status: 400 }
      );
    }

    let pandaId: number | null = null;
    let ceremony = String(body.ceremony ?? "").trim();
    let city = String(body.city ?? "").trim();
    let reviewerName = session.user.name ?? "Devotee";

    if (bookingUuid) {
      const booking = await prisma.bookingRequest.findUnique({
        where: { uuid: bookingUuid },
      });

      if (!booking || !booking.pandaId) {
        return NextResponse.json(
          { error: "Booking or assigned Panda not found." },
          { status: 404 }
        );
      }

      if (booking.devoteeId !== Number(session.user.id)) {
        return NextResponse.json({ error: "Forbidden." }, { status: 403 });
      }

      if (booking.status !== "COMPLETED") {
        return NextResponse.json(
          { error: "You can only review completed pujas." },
          { status: 400 }
        );
      }

      pandaId = booking.pandaId;
      ceremony = booking.ceremony;
      city = booking.city;
      reviewerName = session.user.name ?? booking.devoteeName;
    } else if (pandaUuid) {
      const panda = await prisma.user.findFirst({
        where: { uuid: pandaUuid, userType: "PANDA", activeStatus: 1 },
        select: { id: true, city: true },
      });
      if (!panda) {
        return NextResponse.json(
          { error: "Panda not found." },
          { status: 404 }
        );
      }
      pandaId = panda.id;
      ceremony = ceremony || "Puja Ceremony";
      city = city || panda.city || "Odisha";
    } else {
      return NextResponse.json(
        { error: "Booking or Panda reference is required." },
        { status: 400 }
      );
    }

    const review = await prisma.pandaReview.create({
      data: {
        pandaId,
        reviewerId: Number(session.user.id),
        reviewerName,
        ceremony,
        city,
        rating,
        comment,
        status: "PENDING",
      },
    });

    return NextResponse.json(
      {
        review,
        message: "Thank you! Your review will appear after admin approval.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/reviews error:", error);
    return NextResponse.json(
      { error: "Failed to submit review." },
      { status: 500 }
    );
  }
}
