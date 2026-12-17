import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.userType !== "PANDA") {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const pandaId = Number(session.user.id);
    const bookings = await prisma.bookingRequest.findMany({
      where: { pandaId, activeStatus: 1 },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ bookings });
  } catch (error) {
    console.error("GET /api/panda/bookings error:", error);
    return NextResponse.json(
      { error: "Failed to load Panda bookings." },
      { status: 500 }
    );
  }
}
