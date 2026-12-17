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

    const existing = await prisma.ceremonyCategoryMaster.findUnique({
      where: { uuid },
    });
    if (!existing) {
      return NextResponse.json(
        { error: "Category not found." },
        { status: 404 }
      );
    }

    const name = body.name ? String(body.name).trim() : existing.name;
    const slug =
      name !== existing.name
        ? await generateUniqueSlug(prisma.ceremonyCategoryMaster, name)
        : existing.slug;

    const item = await prisma.ceremonyCategoryMaster.update({
      where: { uuid },
      data: {
        name,
        slug,
        description:
          body.description !== undefined
            ? String(body.description).trim() || null
            : existing.description,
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
    console.error("PATCH /api/admin/masters/categories/[uuid] error:", error);
    return NextResponse.json(
      { error: "Failed to update category." },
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
    await prisma.ceremonyCategoryMaster.delete({ where: { uuid } });
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("DELETE /api/admin/masters/categories/[uuid] error:", error);
    return NextResponse.json(
      { error: "Failed to delete category." },
      { status: 500 }
    );
  }
}
