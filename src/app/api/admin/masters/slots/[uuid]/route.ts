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

    const existing = await prisma.bookingSlotMaster.findUnique({
      where: { uuid },
    });
    if (!existing) {
      return NextResponse.json(
        { error: "Booking slot not found." },
        { status: 404 }
      );
    }

    const item = await prisma.bookingSlotMaster.update({
      where: { uuid },
      data: {
        label: body.label ? String(body.label).trim() : existing.label,
        startTime: body.startTime
          ? String(body.startTime).trim()
          : existing.startTime,
        endTime: body.endTime ? String(body.endTime).trim() : existing.endTime,
        isActive:
          body.isActive !== undefined
            ? Boolean(body.isActive)
            : existing.isActive,
        activeStatus:
          body.isActive !== undefined
            ? Boolean(body.isActive)
              ? 1
              : 0
            : existing.activeStatus,
      },
    });

    return NextResponse.json({ item });
  } catch (error) {
    console.error("PATCH /api/admin/masters/slots/[uuid] error:", error);
    return NextResponse.json(
      { error: "Failed to update booking slot." },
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
    await prisma.bookingSlotMaster.delete({ where: { uuid } });
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("DELETE /api/admin/masters/slots/[uuid] error:", error);
    return NextResponse.json(
      { error: "Failed to delete booking slot." },
      { status: 500 }
    );
  }
}
