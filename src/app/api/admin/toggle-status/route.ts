import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

type ToggleModel =
  | "user"
  | "pandaProfile"
  | "bookingRequest"
  | "pandaReview"
  | "contactInquiry"
  | "ceremonyCategoryMaster"
  | "ceremonyMaster"
  | "locationMaster"
  | "bookingSlotMaster"
  | "languageMaster";

export async function PATCH(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.userType !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const body = await req.json();
    const model = String(body.model ?? "") as ToggleModel;
    const uuid = String(body.uuid ?? "").trim();
    const nextStatus = Number(body.activeStatus) === 0 ? 0 : 1;

    if (!uuid) {
      return NextResponse.json({ error: "uuid is required." }, { status: 400 });
    }

    switch (model) {
      case "user": {
        const updated = await prisma.user.update({
          where: { uuid },
          data: { activeStatus: nextStatus },
          select: { id: true, uuid: true, activeStatus: true, userType: true },
        });
        if (updated.userType === "PANDA") {
          await prisma.pandaProfile.updateMany({
            where: { userId: updated.id },
            data: { activeStatus: nextStatus },
          });
        }
        return NextResponse.json({ activeStatus: updated.activeStatus });
      }
      case "pandaProfile": {
        const updated = await prisma.pandaProfile.update({
          where: { uuid },
          data: { activeStatus: nextStatus },
          select: { activeStatus: true },
        });
        return NextResponse.json({ activeStatus: updated.activeStatus });
      }
      case "bookingRequest": {
        const updated = await prisma.bookingRequest.update({
          where: { uuid },
          data: { activeStatus: nextStatus },
          select: { activeStatus: true },
        });
        return NextResponse.json({ activeStatus: updated.activeStatus });
      }
      case "pandaReview": {
        const updated = await prisma.pandaReview.update({
          where: { uuid },
          data: { activeStatus: nextStatus },
          select: { activeStatus: true },
        });
        return NextResponse.json({ activeStatus: updated.activeStatus });
      }
      case "contactInquiry": {
        const updated = await prisma.contactInquiry.update({
          where: { uuid },
          data: { activeStatus: nextStatus },
          select: { activeStatus: true },
        });
        return NextResponse.json({ activeStatus: updated.activeStatus });
      }
      case "ceremonyCategoryMaster": {
        const updated = await prisma.ceremonyCategoryMaster.update({
          where: { uuid },
          data: { activeStatus: nextStatus, isActive: nextStatus === 1 },
          select: { activeStatus: true },
        });
        return NextResponse.json({ activeStatus: updated.activeStatus });
      }
      case "ceremonyMaster": {
        const updated = await prisma.ceremonyMaster.update({
          where: { uuid },
          data: { activeStatus: nextStatus, isActive: nextStatus === 1 },
          select: { activeStatus: true },
        });
        return NextResponse.json({ activeStatus: updated.activeStatus });
      }
      case "locationMaster": {
        const updated = await prisma.locationMaster.update({
          where: { uuid },
          data: { activeStatus: nextStatus, isActive: nextStatus === 1 },
          select: { activeStatus: true },
        });
        return NextResponse.json({ activeStatus: updated.activeStatus });
      }
      case "bookingSlotMaster": {
        const updated = await prisma.bookingSlotMaster.update({
          where: { uuid },
          data: { activeStatus: nextStatus, isActive: nextStatus === 1 },
          select: { activeStatus: true },
        });
        return NextResponse.json({ activeStatus: updated.activeStatus });
      }
      case "languageMaster": {
        const updated = await prisma.languageMaster.update({
          where: { uuid },
          data: { activeStatus: nextStatus, isActive: nextStatus === 1 },
          select: { activeStatus: true },
        });
        return NextResponse.json({ activeStatus: updated.activeStatus });
      }
      default:
        return NextResponse.json({ error: "Invalid model." }, { status: 400 });
    }
  } catch (error) {
    console.error("PATCH /api/admin/toggle-status error:", error);
    return NextResponse.json(
      { error: "Failed to update status." },
      { status: 500 }
    );
  }
}
