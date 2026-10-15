import React from "react";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getCurrentProfile } from "@/lib/profile";
import DashboardSidebar from "@/components/dashboard/DashboardSidebar";
import DashboardTopBar from "@/components/dashboard/DashboardTopBar";
import PersistentAlarm from "@/components/dashboard/PersistentAlarm";
import { getEffectiveSession } from "@/lib/auth-helpers";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const isDevBypass = process.env.NEXT_PUBLIC_DEV_BYPASS_AUTH === "true";
  let session = await auth();

  if (!session && isDevBypass) {
    session = {
      user: {
        id: "dev-bypass-hospital-id",
        email: "hospital@hemalink.org",
        role: "HOSPITAL",
      },
    } as any;
  }

  if (!session) redirect("/login");

  const currentSession = await getEffectiveSession();
  const currentRole = currentSession?.role || (session.user as any)?.role;
  const role = currentRole;
  if (role === "ADMIN" && !isDevBypass) redirect("/admin");

  let data = await getCurrentProfile((session.user as any)?.id);

  if (!data && isDevBypass) {
    data = {
      user: {
        id: "dev-bypass-hospital-id",
        email: "hospital@hemalink.org",
        role: "HOSPITAL",
      } as any,
      role: "HOSPITAL" as const,
      profile: {
        id: "dev-hosp-id",
        userId: "dev-bypass-hospital-id",
        name: "General Hospital Douala (Demo)",
        address: "Akwa Boulevard",
        city: "Douala",
        phone: "+237 670 000 000",
        licenseNumber: "MED-DLA-DEMO",
        latitude: 4.0511,
        longitude: 9.7679,
        status: "APPROVED" as const,
        rejectionNote: null,
        createdAt: new Date(),
      } as any,
    } as any;
  }

  if (!data) redirect("/login");

  if (!isDevBypass) {
    // RIDER and STAFF are internal employees without a public status field
    if (data.role === "HOSPITAL" || data.role === "DONOR") {
      const p = data.profile as any;
      if (p.status === "PENDING") redirect("/pending-verification");
      if (p.status === "REJECTED") redirect("/rejected");
    }
  }

  const displayName =
    "name" in data.profile && (data.profile as any).name
      ? (data.profile as any).name
      : (data.profile as any).fullName;

  return (
    <div className="min-h-screen bg-gray-50">
      <DashboardSidebar
        role={data.role as "HOSPITAL" | "DONOR" | "RIDER" | "STAFF"}
        displayName={displayName}
        email={data.user.email}
      />
      <div className="ml-64">
        <DashboardTopBar
          role={data.role}
          displayName={displayName}
          email={data.user.email}
        />
        <main className="p-8">{children}</main>
      </div>
      {currentRole === "HOSPITAL" && <PersistentAlarm />}
    </div>
  );
}
