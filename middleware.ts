import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export default auth(async (req) => {
  // Dev bypass — access any page without auth for testing/pitching
  if (process.env.NEXT_PUBLIC_DEV_BYPASS_AUTH === "true") {
    return NextResponse.next();
  }

  const { pathname } = req.nextUrl;
  const isLoggedIn = !!req.auth;
  const role = (req.auth?.user as any)?.role;

  // --- Admin area ---
  if (pathname.startsWith("/admin")) {
    if (!isLoggedIn || role !== "ADMIN") {
      return NextResponse.redirect(new URL("/login", req.url));
    }
    return NextResponse.next();
  }

  // --- Dashboard area ---
  if (pathname.startsWith("/dashboard")) {
    if (!isLoggedIn) {
      return NextResponse.redirect(new URL("/login", req.url));
    }

    // Admins go to /admin
    if (role === "ADMIN") {
      return NextResponse.redirect(new URL("/admin", req.url));
    }

    // Internal staff roles: RIDER and STAFF are verified by default
    if (role === "RIDER" || role === "STAFF") {
      // Role-specific route protections for internal staff
      if (role === "RIDER" && pathname.startsWith("/dashboard/requests")) {
        return NextResponse.redirect(new URL("/dashboard/rides", req.url));
      }
      return NextResponse.next();
    }

    // Public roles (HOSPITAL, DONOR) check verification status
    const userId = (req.auth?.user as any)?.id;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { hospital: true, donor: true },
    });

    const profile = user?.hospital || user?.donor || null;

    if (!profile) {
      return NextResponse.redirect(new URL("/login", req.url));
    }

    if (profile.status === "PENDING") {
      return NextResponse.redirect(new URL("/pending-verification", req.url));
    }

    if (profile.status === "REJECTED") {
      return NextResponse.redirect(new URL("/rejected", req.url));
    }

    // APPROVED → allow through
    return NextResponse.next();
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/dashboard/:path*", "/admin/:path*"],
};
