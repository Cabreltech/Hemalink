import React from "react";
import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/profile";
import DonorOverview from "@/components/dashboard/donor/DonorOverview";
import { getEffectiveSession } from "@/lib/auth-helpers";

export default async function DonorDashboardPage() {
  const session = await getEffectiveSession();
  if (!session) redirect("/login");

  let data: any = await getCurrentProfile((session.user as any)?.id || session.userId);

  if (!data) {
    data = {
      user: {
        id: session.userId,
        email: session.email || "donor@hemalink.org",
        role: "DONOR",
      },
      role: "DONOR",
      profile: {
        fullName: "Paul Atangana",
        bloodType: "O_NEGATIVE",
        phone: "+237 677 12 34 56",
        address: "Melen",
        city: "Yaoundé",
        available: true,
      },
    };
  }

  return <DonorOverview data={data as any} />;
}
