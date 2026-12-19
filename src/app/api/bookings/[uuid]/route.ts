import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const ALLOWED_STATUSES = new Set([
  "PENDING",
  "CONFIRMED",
  "COMPLETED",
  "CANCELLED",
]);

export async function PATCH(
  req: Request,
  context: { params: Promise<{ uuid: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const { uuid } = await context.params;
    const body = await req.json();
    const status = String(body.status ?? "").toUpperCase();

    if (!ALLOWED_STATUSES.has(status)) {
      return NextResponse.json({ error: "Invalid status." }, { status: 400 });
    }

    const existing = await prisma.bookingRequest.findUnique({
      where: { uuid },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Booking request not found." },
        { status: 404 }
      );
    }

    if (session.user.userType === "END_USER") {
      if (existing.devoteeId !== Number(session.user.id)) {
        return NextResponse.json({ error: "Forbidden." }, { status: 403 });
      }
      if (status !== "CANCELLED" || existing.status !== "PENDING") {
        return NextResponse.json(
          { error: "Only pending bookings can be cancelled." },
          { status: 400 }
        );
      }
    } else if (
      session.user.userType === "PANDA" &&
      existing.pandaId !== Number(session.user.id)
    ) {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }

    const booking = await prisma.bookingRequest.update({
      where: { uuid },
      data: {
        status: status as "PENDING" | "CONFIRMED" | "COMPLETED" | "CANCELLED",
      },
    });

    return NextResponse.json({ booking });
  } catch (error) {
    console.error("PATCH /api/bookings/[uuid] error:", error);
    return NextResponse.json(
      { error: "Failed to update booking status." },
      { status: 500 }
    );
  }
}
