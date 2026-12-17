import { NextResponse } from "next/server";
import { generateSalt, hashPassword } from "@/lib/password";
import { parseNumberIdArray } from "@/lib/panda-masters";
import { prisma } from "@/lib/prisma";
import { generateUniqueSlug } from "@/lib/slug";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const name = String(body.name ?? "").trim();
    const email = String(body.email ?? "")
      .trim()
      .toLowerCase();
    const password = String(body.password ?? "");
    const phone = String(body.phone ?? "").trim();
    const city = String(body.city ?? "").trim();
    const requestedRole = String(body.userType ?? "END_USER").toUpperCase();

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: "Name, email, and password are required." },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters." },
        { status: 400 }
      );
    }

    if (requestedRole !== "END_USER" && requestedRole !== "PANDA") {
      return NextResponse.json(
        { error: "Invalid account type." },
        { status: 400 }
      );
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const passwordSalt = generateSalt();
    const passwordHash = hashPassword(password, passwordSalt);
    const isPanda = requestedRole === "PANDA";

    const experienceYears = Number(body.experienceYears ?? 0) || 0;
    const languageIds = parseNumberIdArray(body.languageIds);
    const serviceIds = parseNumberIdArray(body.serviceIds);

    const bio = body.bio ? String(body.bio).trim() : null;
    const imageUrl = body.imageUrl ? String(body.imageUrl).trim() : null;
    const uniqueSlug = isPanda
      ? await generateUniqueSlug(prisma.pandaProfile, name)
      : "";

    const user = await prisma.user.create({
      data: {
        name,
        email,
        phone: phone || null,
        city: city || null,
        passwordSalt,
        passwordHash,
        userType: isPanda ? "PANDA" : "END_USER",
        status: isPanda ? "PENDING_REVIEW" : "ACTIVE",
        ...(isPanda
          ? {
              pandaProfile: {
                create: {
                  slug: uniqueSlug,
                  experienceYears,
                  languageIds,
                  serviceIds,
                  bio,
                  imageUrl,
                },
              },
            }
          : {}),
      },
      select: {
        id: true,
        name: true,
        email: true,
        userType: true,
        status: true,
      },
    });

    return NextResponse.json({ user }, { status: 201 });
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json(
      { error: "Unable to create account right now." },
      { status: 500 }
    );
  }
}
