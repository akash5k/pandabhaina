import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { generateSalt, hashPassword, verifyPassword } from "@/lib/password";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: Number(session.user.id) },
      select: {
        uuid: true,
        name: true,
        email: true,
        phone: true,
        city: true,
        userType: true,
      },
    });

    if (!user) {
      return NextResponse.json({ error: "Account not found." }, { status: 404 });
    }

    return NextResponse.json({ user });
  } catch (error) {
    console.error("GET /api/profile error:", error);
    return NextResponse.json(
      { error: "Failed to load profile." },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const body = await req.json();
    const userId = Number(session.user.id);
    const name = body.name !== undefined ? String(body.name).trim() : undefined;
    const phone =
      body.phone !== undefined ? String(body.phone).trim() || null : undefined;
    const city =
      body.city !== undefined ? String(body.city).trim() || null : undefined;

    const currentPassword = String(body.currentPassword ?? "");
    const newPassword = String(body.newPassword ?? "");

    let passwordUpdate:
      | { passwordSalt: string; passwordHash: string }
      | undefined;

    if (newPassword) {
      if (newPassword.length < 6) {
        return NextResponse.json(
          { error: "New password must be at least 6 characters." },
          { status: 400 }
        );
      }
      if (!currentPassword) {
        return NextResponse.json(
          { error: "Current password is required to set a new password." },
          { status: 400 }
        );
      }

      const existing = await prisma.user.findUnique({
        where: { id: userId },
        select: { passwordSalt: true, passwordHash: true },
      });
      if (
        !existing ||
        !verifyPassword(
          currentPassword,
          existing.passwordSalt,
          existing.passwordHash
        )
      ) {
        return NextResponse.json(
          { error: "Current password is incorrect." },
          { status: 400 }
        );
      }

      const passwordSalt = generateSalt();
      const passwordHash = hashPassword(newPassword, passwordSalt);
      passwordUpdate = { passwordSalt, passwordHash };
    }

    if (name !== undefined && !name) {
      return NextResponse.json(
        { error: "Name cannot be empty." },
        { status: 400 }
      );
    }

    const user = await prisma.user.update({
      where: { id: userId },
      data: {
        name,
        phone,
        city,
        ...passwordUpdate,
      },
      select: {
        uuid: true,
        name: true,
        email: true,
        phone: true,
        city: true,
        userType: true,
      },
    });

    return NextResponse.json({ user });
  } catch (error) {
    console.error("PATCH /api/profile error:", error);
    return NextResponse.json(
      { error: "Failed to update account." },
      { status: 500 }
    );
  }
}
