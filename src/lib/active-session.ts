import { Role } from "@prisma/client";
import { getSession } from "./auth";
import { prisma } from "./prisma";

/**
 * Verifies the JWT session AND confirms in PostgreSQL that the user still exists
 * and has not had portal access revoked (isActive === true).
 */
export async function getActiveUser(requiredRole?: Role) {
  try {
    const session = await getSession();
    if (!session) return null;
    if (requiredRole && session.role !== requiredRole) return null;

    const user = await prisma.user.findUnique({
      where: { id: session.userId },
      select: { id: true, email: true, name: true, role: true, isActive: true },
    });

    if (!user || !user.isActive) return null;
    if (requiredRole && user.role !== requiredRole) return null;

    return user;
  } catch (error) {
    console.error("getActiveUser error:", error);
    return null;
  }
}
