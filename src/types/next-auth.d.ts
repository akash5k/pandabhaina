import type { DefaultSession } from "next-auth";
import type { DefaultJWT } from "next-auth/jwt";

export type AppUserType = "END_USER" | "PANDA" | "ADMIN";
export type AppAccountStatus = "ACTIVE" | "PENDING_REVIEW" | "INACTIVE";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      uuid: string;
      userType: AppUserType;
      status: AppAccountStatus;
      pandaSlug?: string | null;
    } & DefaultSession["user"];
  }

  interface User {
    id: string;
    uuid: string;
    userType: AppUserType;
    status: AppAccountStatus;
    pandaSlug?: string | null;
  }
}

declare module "next-auth/jwt" {
  interface JWT extends DefaultJWT {
    id: string;
    uuid: string;
    userType: AppUserType;
    status: AppAccountStatus;
    pandaSlug?: string | null;
  }
}
