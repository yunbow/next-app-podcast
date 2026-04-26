import { DefaultSession } from "next-auth";
import type { PlanId } from "@/lib/stripe/plans";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      isAdmin: boolean;
      plan: PlanId;
    } & DefaultSession["user"];
  }

  interface User {
    isAdmin?: boolean;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    isAdmin: boolean;
    plan: PlanId;
  }
}
