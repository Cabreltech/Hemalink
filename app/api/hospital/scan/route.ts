import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth-helpers";
import { BLOOD_BAG_SHELF_LIFE_DAYS } from "@/lib/constants";

export async function POST(req: Request) {
  const session = await requireRole(["HOSPITAL", "ADMIN"]);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const { barcode, bloodType, action = "IN", notes } = body;

  if (!barcode || typeof barcode !== "string") {
    return NextResponse.json({ error: "Barcode required" }, { status: 400 });
  }

  // Resolve hospital context
  let hospitalId: string | null = null;
  const userRole = session.user?.role || session.role;

  if (userRole === "HOSPITAL") {
    const hospital = await prisma.hospital.findUnique({ where: { userId: session.userId } });
    hospitalId = hospital?.id ?? null;
  } else if (userRole === "ADMIN") {
    hospitalId = body.hospitalId ?? null;
    if (!hospitalId) {
      const anyH = await prisma.hospital.findFirst({ where: { status: "APPROVED" } });
      hospitalId = anyH?.id ?? null;
    }
  }

  if (!hospitalId) {
    return NextResponse.json({ error: "No hospital context" }, { status: 400 });
  }

  try {
    if (action === "IN" || action === "TRANSFER_IN") {
      if (!bloodType) {
        return NextResponse.json({ error: "Blood type required for IN scan" }, { status: 400 });
      }
      const existing = await prisma.bloodUnit.findUnique({ where: { barcode } });
      if (existing) {
        return NextResponse.json({ error: `Unit ${barcode} already exists.` }, { status: 409 });
      }

      const now = new Date();
      const expiresAt = new Date(now.getTime() + BLOOD_BAG_SHELF_LIFE_DAYS * 24 * 60 * 60 * 1000);

      const unit = await prisma.$transaction(async (tx) => {
        const created = await tx.bloodUnit.create({
          data: { barcode, bloodType, hospitalId: hospitalId!, status: "IN_STOCK", expiresAt },
        });
        await tx.bloodInventoryScan.create({
          data: { unitId: created.id, hospitalId: hospitalId!, scannedById: session.userId, action, notes },
        });
        return created;
      });

      return NextResponse.json({
        success: true,
        message: `Added ${bloodType.replace("_", " ")} unit to inventory.`,
        unitId: unit.id,
      });
    }

    const unit = await prisma.bloodUnit.findUnique({ where: { barcode } });
    if (!unit) return NextResponse.json({ error: `Unit ${barcode} not found.` }, { status: 404 });
    if (unit.hospitalId !== hospitalId) {
      return NextResponse.json({ error: `Unit not at your hospital.` }, { status: 403 });
    }

    const newStatus =
      action === "TRANSFER_OUT" ? "IN_TRANSIT" :
      action === "OUT" ? "USED" : "DISCARDED";

    await prisma.$transaction(async (tx) => {
      await tx.bloodUnit.update({ where: { id: unit.id }, data: { status: newStatus as any } });
      await tx.bloodInventoryScan.create({
        data: { unitId: unit.id, hospitalId: hospitalId!, scannedById: session.userId, action, notes },
      });
    });

    return NextResponse.json({ success: true, message: `Unit ${barcode} marked ${newStatus}.` });
  } catch (e) {
    console.error("Scan error:", e);
    return NextResponse.json({ error: "Scan failed" }, { status: 500 });
  }
}
