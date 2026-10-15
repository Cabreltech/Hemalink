import { redirect } from "next/navigation";
import LiveMap from "@/components/map/LiveMap";
import { getEffectiveSession } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";

export default async function HospitalMapPage() {
  const session = await getEffectiveSession();
  if (!session) redirect("/login");

  if (session.role !== "HOSPITAL" && session.role !== "ADMIN") {
    redirect("/dashboard");
  }

  return (
    <div className="mx-auto max-w-7xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Live Map</h1>
        <p className="mt-2 text-gray-500">
          Your hospital, your riders, and your active blood requests.
        </p>
      </div>
      <LiveMap mode="HOSPITAL" />
    </div>
  );
}
