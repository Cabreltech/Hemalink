import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth-helpers";

export async function POST(req: Request) {
  const session = await requireRole(["RIDER"]);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { action } = await req.json(); // "start" | "end"

  const rider = await prisma.rider.findUnique({ where: { userId: session.userId } });
  if (!rider) return NextResponse.json({ error: "Rider not found" }, { status: 404 });

  if (action === "start") {
    if (rider.status !== "OFFLINE") {
      return NextResponse.json({ error: "Already on shift" }, { status: 400 });
    }

    await prisma.$transaction([
      prisma.rider.update({
        where: { id: rider.id },
        data: { status: "AVAILABLE" },
      }),
      prisma.riderShift.create({ data: { riderId: rider.id } }),
    ]);

    return NextResponse.json({ success: true, status: "AVAILABLE" });
  }

  if (action === "end") {
    const openShift = await prisma.riderShift.findFirst({
      where: { riderId: rider.id, endedAt: null },
      orderBy: { startedAt: "desc" },
    });

    if (openShift) {
      await prisma.riderShift.update({
        where: { id: openShift.id },
        data: { endedAt: new Date() },
      });
    }

    await prisma.rider.update({
      where: { id: rider.id },
      data: { status: "OFFLINE" },
    });

    return NextResponse.json({ success: true, status: "OFFLINE" });
  }

  return NextResponse.json({ error: "Invalid action" }, { status: 400 });
}
