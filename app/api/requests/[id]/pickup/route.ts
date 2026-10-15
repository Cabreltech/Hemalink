import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth-helpers";

export async function POST(
  req: Request,
  { params }: { params: { id: string } | Promise<{ id: string }> }
) {
  const session = await requireRole(["RIDER"]);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const resolvedParams = await Promise.resolve(params);
  const { id } = resolvedParams;
  const { barcode } = await req.json();

  if (!barcode) return NextResponse.json({ error: "Barcode required" }, { status: 400 });

  const request = await prisma.bloodRequest.findUnique({ where: { id } });
  if (!request) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const updated = await prisma.bloodRequest.update({
    where: { id },
    data: {
      pickupBarcode: barcode,
      pickupConfirmedAt: new Date(),
      status: "IN_TRANSIT",
    },
  });

  return NextResponse.json({ success: true, request: updated });
}
