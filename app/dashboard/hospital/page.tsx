import React from "react";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getCurrentProfile } from "@/lib/profile";
import HospitalOverview from "@/components/dashboard/hospital/HospitalOverview";
import { getEffectiveSession } from "@/lib/auth-helpers";

export default async function HospitalDashboardPage() {
  const session = await getEffectiveSession();
  if (!session) redirect("/login");

  let data: any = await getCurrentProfile((session.user as any)?.id || session.userId);

  if (!data) {
    data = {
      user: {
        id: session.userId,
        email: session.email || "hospital@hemalink.org",
        role: "HOSPITAL",
      },
      role: "HOSPITAL",
      profile: {
        name: "Hôpital Central de Yaoundé",
        licenseNumber: "CMR-MINSANTE-2024-081",
        phone: "+237 222 23 40 50",
        address: "Boulevard du 20 Mai",
        city: "Yaoundé",
      },
    };
  }

  return <HospitalOverview data={data as any} />;
}
