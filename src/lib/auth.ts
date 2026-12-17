import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { verifyPassword } from "@/lib/password";
import { prisma } from "@/lib/prisma";
import type { AppAccountStatus, AppUserType } from "@/types/next-auth";

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET,
  session: {
    strategy: "jwt",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  providers: [
    CredentialsProvider({
      id: "credentials",
      name: "Email & Password",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
        expectedUserType: { label: "User Type", type: "text" },
      },
      async authorize(credentials) {
        const email = credentials?.email?.trim().toLowerCase();
        const password = credentials?.password;
        const expectedUserType = credentials?.expectedUserType as
          | AppUserType
          | undefined;

        if (!email || !password) {
          throw new Error("Email and password are required.");
        }

        const user = await prisma.user.findUnique({
          where: { email },
          include: { pandaProfile: { select: { slug: true } } },
        });

        if (!user) {
          throw new Error("Invalid email or password.");
        }

        if (user.status === "INACTIVE" || user.activeStatus === 0) {
          throw new Error(
            "Your account is inactive. Please contact support."
          );
        }

        const isValidPassword = verifyPassword(
          password,
          user.passwordSalt,
          user.passwordHash
        );
        if (!isValidPassword) {
          throw new Error("Invalid email or password.");
        }

        if (expectedUserType && user.userType !== expectedUserType) {
          throw new Error("Access denied for this portal.");
        }

        return {
          id: String(user.id),
          uuid: user.uuid,
          name: user.name,
          email: user.email,
          userType: user.userType as AppUserType,
          status: user.status as AppAccountStatus,
          pandaSlug: user.pandaProfile?.slug ?? null,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.uuid = user.uuid;
        token.userType = user.userType;
        token.status = user.status;
        token.pandaSlug = user.pandaSlug ?? null;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id;
        session.user.uuid = token.uuid;
        session.user.userType = token.userType;
        session.user.status = token.status;
        session.user.pandaSlug = token.pandaSlug ?? null;
      }
      return session;
    },
  },
};
