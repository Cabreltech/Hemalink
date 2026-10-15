import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth-helpers";

export async function POST(req: Request) {
  const session = await requireRole(["ADMIN"]);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { email, password, fullName, phone, licenseNumber, employeeId, bikeCode, bikeModel, coldBoxId, coldBoxModel } = await req.json();

  if (!email || !password || password.length < 8) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return NextResponse.json({ error: "Email already in use" }, { status: 409 });

  const passwordHash = await bcrypt.hash(password, 12);

  const result = await prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: { email, passwordHash, role: "RIDER", emailVerified: new Date() },
    });

    const bike = await tx.bike.create({
      data: {
        code: bikeCode,
        model: bikeModel,
        coldBoxId,
        coldBoxModel,
        purchasedAt: new Date(),
      },
    });

    const rider = await tx.rider.create({
      data: {
        userId: user.id,
        fullName,
        phone,
        licenseNumber,
        employeeId,
        bikeId: bike.id,
      },
    });

    return { user, rider, bike };
  });

  return NextResponse.json({ success: true, ...result });
}
