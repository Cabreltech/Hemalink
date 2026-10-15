import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(req: Request) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { available } = await req.json();
  if (typeof available !== "boolean") {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const userId = (session.user as any).id;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { donor: true },
  });

  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  if (user.donor) {
    await prisma.donor.update({
      where: { id: user.donor.id },
      data: { available },
    });
  } else {
    return NextResponse.json(
      { error: "Role does not support availability" },
      { status: 400 }
    );
  }

  return NextResponse.json({ success: true, available });
}
