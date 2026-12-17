import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ uuid: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.userType !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const { uuid } = await context.params;
    const body = await req.json();
    const rawStatus = String(body.status ?? "").toUpperCase();
    const status =
      rawStatus === "APPROVED" || rawStatus === "REJECTED"
        ? rawStatus
        : "PENDING";

    const item = await prisma.pandaReview.update({
      where: { uuid },
      data: { status },
    });

    return NextResponse.json({ item });
  } catch (error) {
    console.error("PATCH /api/admin/reviews/[uuid] error:", error);
    return NextResponse.json(
      { error: "Failed to update review." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ uuid: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.userType !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const { uuid } = await context.params;
    await prisma.pandaReview.delete({ where: { uuid } });

    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("DELETE /api/admin/reviews/[uuid] error:", error);
    return NextResponse.json(
      { error: "Failed to delete review." },
      { status: 500 }
    );
  }
}
