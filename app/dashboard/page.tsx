import React from "react";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getCurrentProfile } from "@/lib/profile";
import HospitalOverview from "@/components/dashboard/hospital/HospitalOverview";
import DonorOverview from "@/components/dashboard/donor/DonorOverview";

export default async function DashboardPage() {
  const session = await auth();
  if (!session) redirect("/login");

  const data = await getCurrentProfile((session.user as any)?.id);
  if (!data) redirect("/login");

  if (data.role === "HOSPITAL") return <HospitalOverview data={data} />;
  if (data.role === "DONOR") return <DonorOverview data={data} />;
  if (data.role === "RIDER") {
    return (
      <div className="rounded-3xl border border-gray-100 bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-gray-900">Rider Dashboard</h1>
        <p className="mt-2 text-gray-500">Welcome to the pilot rider dispatch console.</p>
      </div>
    );
  }
  if (data.role === "STAFF") {
    return (
      <div className="rounded-3xl border border-gray-100 bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-gray-900">Staff Dashboard</h1>
        <p className="mt-2 text-gray-500">Welcome to the pilot operations console.</p>
      </div>
    );
  }

  redirect("/login");
}
