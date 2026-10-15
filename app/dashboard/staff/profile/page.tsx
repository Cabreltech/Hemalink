import React from "react";
import { redirect } from "next/navigation";
import { getEffectiveSession } from "@/lib/auth-helpers";
import { getCurrentProfile, bloodTypeLabels } from "@/lib/profile";
import LocationPanel from "@/components/dashboard/LocationPanel";

export default async function ProfilePage() {
  const session = await getEffectiveSession();
  if (!session) redirect("/login");

  const data = await getCurrentProfile((session.user as any)?.id || session.userId);
  if (!data) redirect("/login");

  const p = data.profile;
  const isHospital = data.role === "HOSPITAL";
  const isDonor = data.role === "DONOR";
  const isRider = data.role === "RIDER";
  const isStaff = data.role === "STAFF";

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Profile</h1>
        <p className="mt-2 text-gray-500">
          Your account information on Hemalink.
        </p>
      </div>

      <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm md:p-8">
        <dl className="grid gap-5 md:grid-cols-2">
          {isHospital && (
            <>
              <Detail label="Hospital name" value={(p as any).name} />
              <Detail label="License number" value={(p as any).licenseNumber} />
            </>
          )}
          {isDonor && (
            <>
              <Detail label="Full name" value={(p as any).fullName} />
              <Detail
                label="Blood type"
                value={bloodTypeLabels[(p as any).bloodType] || (p as any).bloodType}
              />
              <Detail
                label="Date of birth"
                value={new Date((p as any).dateOfBirth).toLocaleDateString()}
              />
            </>
          )}
          {isRider && (
            <>
              <Detail label="Full name" value={(p as any).fullName} />
              <Detail label="Employee ID" value={(p as any).employeeId} />
              <Detail label="License number" value={(p as any).licenseNumber} />
              <Detail
                label="Assigned Bike"
                value={(p as any).bike ? `${(p as any).bike.code} (${(p as any).bike.model})` : "Unassigned"}
              />
            </>
          )}
          {isStaff && (
            <>
              <Detail label="Full name" value={(p as any).fullName} />
              <Detail label="Role" value={(p as any).staffRole || (p as any).role} />
            </>
          )}
          <Detail label="Email" value={data.user.email} />
          <Detail label="Phone" value={(p as any).phone || "—"} />
          {(p as any).address && <Detail label="Address" value={(p as any).address} />}
          {(p as any).city && <Detail label="City" value={(p as any).city} />}
        </dl>
      </div>

      {"latitude" in (p as any) && (p as any).latitude != null && (
        <div className="mt-6">
          <LocationPanel
            currentLat={(p as any).latitude}
            currentLng={(p as any).longitude}
          />
        </div>
      )}
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wide text-gray-400">{label}</dt>
      <dd className="mt-1 text-sm font-medium text-gray-800">{value}</dd>
    </div>
  );
}
