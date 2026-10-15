import { auth } from "./auth";
import { prisma } from "./prisma";
import { DEMO_MODE } from "./constants";

export interface EffectiveSession {
  userId: string;
  email: string;
  role: string;
  isBypass: boolean;
  user?: {
    id: string;
    email: string;
    role: string;
  };
}

export async function getEffectiveSession(): Promise<EffectiveSession | null> {
  const session = await auth();

  if (session?.user) {
    const userId = (session.user as any).id;
    const email = session.user.email!;
    const role = (session.user as any).role;
    return {
      userId,
      email,
      role,
      isBypass: false,
      user: { id: userId, email, role },
    };
  }

  if (!DEMO_MODE) return null;

  try {
    // Pick an admin user as the demo identity
    const admin = await prisma.user.findFirst({
      where: { role: "ADMIN" },
      select: { id: true, email: true, role: true },
    });

    if (admin) {
      return {
        userId: admin.id,
        email: admin.email,
        role: admin.role,
        isBypass: true,
        user: { id: admin.id, email: admin.email, role: admin.role },
      };
    }

    const anyUser = await prisma.user.findFirst({
      select: { id: true, email: true, role: true },
    });

    if (anyUser) {
      return {
        userId: anyUser.id,
        email: anyUser.email,
        role: anyUser.role,
        isBypass: true,
        user: { id: anyUser.id, email: anyUser.email, role: anyUser.role },
      };
    }
  } catch (err) {
    // DB offline / unreachable in demo mode
  }

  // No users in DB (or DB offline) — return a synthetic session so pages still load
  return {
    userId: "demo-synthetic",
    email: "demo@hemalink.com",
    role: "ADMIN",
    isBypass: true,
    user: {
      id: "demo-synthetic",
      email: "demo@hemalink.com",
      role: "ADMIN",
    },
  };
}

export const requireAuth = getEffectiveSession;

export async function requireRole(allowed: string[]): Promise<EffectiveSession | null> {
  const s = await getEffectiveSession();
  if (!s) return null;
  if (s.isBypass) return s;
  if (!allowed.includes(s.role)) return null;
  return s;
}
