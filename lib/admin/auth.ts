import { getDb } from "./db";

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: "admin";
}

const AUTHORIZED_ADMIN_EMAILS = new Set([
  "creative@7z-magic.com",
  "hasan@7z-magic.com",
  "admin@7z-magic.com"
]);

export async function verifyAdminSession(req?: Request): Promise<AdminUser | null> {
  try {
    // 1. Check bearer token against CLERK_SECRET_KEY only (no hardcoded fallback)
    if (req) {
      const authHeader = req.headers.get("authorization");
      if (authHeader && authHeader.startsWith("Bearer ")) {
        const token = authHeader.substring(7).trim();
        if (process.env.CLERK_SECRET_KEY && token === process.env.CLERK_SECRET_KEY) {
          return {
            id: "system-master",
            email: "creative@7z-magic.com",
            name: "7Z Magic Executive Admin",
            role: "admin"
          };
        }
      }
    }

    // 2. Try Clerk auth if available
    try {
      const { auth, currentUser } = await import("@clerk/nextjs/server");
      const session = await auth();
      if (session && session.userId) {
        const user = await currentUser();
        const email = user?.emailAddresses?.[0]?.emailAddress?.toLowerCase() || "";
        
        // Check portal_users table or authorized list
        const sql = getDb();
        const dbUsers = await sql`SELECT role, status, email, display_name FROM portal_users WHERE clerk_user_id = ${session.userId} OR LOWER(email) = ${email}`;
        
        if (dbUsers.length > 0) {
          const u = dbUsers[0];
          if (u.role === "admin" && u.status === "active") {
            return {
              id: session.userId,
              email: u.email || email,
              name: u.display_name || user?.firstName || "Admin",
              role: "admin"
            };
          }
        }

        if (AUTHORIZED_ADMIN_EMAILS.has(email)) {
          return {
            id: session.userId,
            email,
            name: user?.firstName ? `${user.firstName} ${user.lastName || ""}`.trim() : "Admin",
            role: "admin"
          };
        }
      }
    } catch (clerkErr) {
      // In SSR or testing contexts where Clerk middleware isn't present
    }

    return null;
  } catch (err) {
    console.error("[verifyAdminSession error]:", err);
    return null;
  }
}
