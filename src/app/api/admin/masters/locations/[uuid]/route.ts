import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateUniqueSlug } from "@/lib/slug";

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

    const existing = await prisma.locationMaster.findUnique({ where: { uuid } });
    if (!existing) {
      return NextResponse.json(
        { error: "Location not found." },
        { status: 404 }
      );
    }

    const name = body.name ? String(body.name).trim() : existing.name;
    const slug =
      name !== existing.name
        ? await generateUniqueSlug(prisma.locationMaster, name)
        : existing.slug;

    const item = await prisma.locationMaster.update({
      where: { uuid },
      data: {
        name,
        slug,
        district:
          body.district !== undefined
            ? String(body.district).trim() || null
            : existing.district,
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
    console.error("PATCH /api/admin/masters/locations/[uuid] error:", error);
    return NextResponse.json(
      { error: "Failed to update location." },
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
    await prisma.locationMaster.delete({ where: { uuid } });
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("DELETE /api/admin/masters/locations/[uuid] error:", error);
    return NextResponse.json(
      { error: "Failed to delete location." },
      { status: 500 }
    );
  }
}
