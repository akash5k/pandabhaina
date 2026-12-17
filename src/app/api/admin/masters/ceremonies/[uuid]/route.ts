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

    const existing = await prisma.ceremonyMaster.findUnique({ where: { uuid } });
    if (!existing) {
      return NextResponse.json(
        { error: "Ceremony not found." },
        { status: 404 }
      );
    }

    const name = body.name ? String(body.name).trim() : existing.name;
    const slug =
      name !== existing.name
        ? await generateUniqueSlug(prisma.ceremonyMaster, name)
        : existing.slug;

    let categoryId = existing.categoryId;
    if (body.categoryUuid !== undefined) {
      if (!body.categoryUuid) {
        categoryId = null;
      } else {
        const cat = await prisma.ceremonyCategoryMaster.findUnique({
          where: { uuid: String(body.categoryUuid).trim() },
          select: { id: true },
        });
        categoryId = cat?.id ?? null;
      }
    }

    const samagriList =
      body.samagriList !== undefined
        ? Array.isArray(body.samagriList)
          ? body.samagriList
              .map((s: unknown) => String(s).trim())
              .filter(Boolean)
          : String(body.samagriList ?? "")
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean)
        : existing.samagriList;

    const suggestedDakshina =
      body.suggestedDakshina !== undefined
        ? Number(body.suggestedDakshina) || null
        : existing.suggestedDakshina;

    const item = await prisma.ceremonyMaster.update({
      where: { uuid },
      data: {
        name,
        slug,
        categoryId,
        samagriList,
        suggestedDakshina,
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
      include: {
        category: { select: { id: true, uuid: true, name: true } },
      },
    });

    return NextResponse.json({ item });
  } catch (error) {
    console.error("PATCH /api/admin/masters/ceremonies/[uuid] error:", error);
    return NextResponse.json(
      { error: "Failed to update ceremony." },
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
    await prisma.ceremonyMaster.delete({ where: { uuid } });
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("DELETE /api/admin/masters/ceremonies/[uuid] error:", error);
    return NextResponse.json(
      { error: "Failed to delete ceremony." },
      { status: 500 }
    );
  }
}
