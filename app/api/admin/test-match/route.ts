import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { findClosestDonors, findClosestRiders } from "@/lib/matching";

export async function GET(req: Request) {
  const isDevBypass = process.env.NEXT_PUBLIC_DEV_BYPASS_AUTH === "true";
  const session = await auth();
  if (!isDevBypass && (!session || (session.user as any)?.role !== "ADMIN")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const bloodType = searchParams.get("bloodType") || "O_POSITIVE";
  const lat = parseFloat(searchParams.get("lat") || "0");
  const lng = parseFloat(searchParams.get("lng") || "0");
  const radius = parseFloat(searchParams.get("radius") || "20");

  const [donors, riders] = await Promise.all([
    findClosestDonors({ latitude: lat, longitude: lng }, bloodType, radius),
    findClosestRiders({ latitude: lat, longitude: lng }, radius),
  ]);

  return NextResponse.json({ donors, riders });
}
