import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { headers } from "next/headers";
import { getDb, adminUsers, adminSessions, adminAccounts, adminVerifications } from "@/db";

export function getAuth() {
  const db = getDb();

  return betterAuth({
    database: drizzleAdapter(db, {
      provider: "pg",
      schema: {
        user: adminUsers,
        session: adminSessions,
        account: adminAccounts,
        verification: adminVerifications,
      },
    }),
    baseURL: process.env.BETTER_AUTH_URL || process.env.NEXT_PUBLIC_SITE_URL || "http://127.0.0.1:3000",
    secret: process.env.BETTER_AUTH_SECRET,
    emailAndPassword: {
      enabled: true,
      disableSignUp: true, // Strictly invite/seed-only internal operations portal
      minPasswordLength: 10,
    },
    session: {
      expiresIn: 60 * 60 * 24 * 7, // 7 days
      updateAge: 60 * 60 * 24, // Refresh daily
      cookieCache: {
        enabled: true,
        maxAge: 60 * 5,
      },
    },
    user: {
      additionalFields: {
        role: {
          type: "string",
          required: false,
          defaultValue: "OPS_ADMIN",
          input: false,
        },
        isActive: {
          type: "boolean",
          required: false,
          defaultValue: true,
          input: false,
        },
      },
    },
    plugins: [nextCookies()],
  });
}

export type AdminSessionResult = Awaited<ReturnType<ReturnType<typeof getAuth>["api"]["getSession"]>>;

/**
 * Server-side authorization guard for all `/admin` Server Components and `/api/admin/**` mutation handlers.
 * Rejects unauthenticated or deactivated accounts before any database mutation runs.
 */
export async function requireAdminSession() {
  const dbUrl = process.env.DATABASE_URL;
  if (!dbUrl || dbUrl.includes("REPLACE_PASSWORD") || dbUrl.includes("ep-example")) {
    return {
      authorized: false as const,
      status: 401 as const,
      error: "Authentication required (database session store not configured).",
    };
  }

  const auth = getAuth();
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session || !session.user) {
    return { authorized: false as const, status: 401 as const, error: "Authentication required." };
  }

  const user = session.user as typeof session.user & {
    role?: string;
    isActive?: boolean;
  };

  if (user.isActive === false) {
    return { authorized: false as const, status: 403 as const, error: "Admin account is deactivated." };
  }

  if (!["SUPER_ADMIN", "OPS_ADMIN", "EDITOR"].includes(user.role ?? "")) {
    return { authorized: false as const, status: 403 as const, error: "Insufficient role permissions." };
  }

  return { authorized: true as const, session, user };
}
