import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth-helpers";

export async function GET(
  _: Request,
  { params }: { params: { id: string } | Promise<{ id: string }> }
) {
  const session = await requireRole(["RIDER", "HOSPITAL", "ADMIN"]);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const resolvedParams = await Promise.resolve(params);
  const id = resolvedParams.id;

  const request = await prisma.bloodRequest.findUnique({
    where: { id },
    include: {
      hospital: true,
      sourceHospital: true,
      assignedRider: {
        include: { bike: true },
      },
    },
  });

  if (!request) return NextResponse.json({ error: "Not found" }, { status: 404 });

  return NextResponse.json({ request });
}
