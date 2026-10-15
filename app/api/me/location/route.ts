import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { isValidLatLng } from "@/lib/geo";

export async function PATCH(req: Request) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { latitude, longitude } = await req.json();

  if (!isValidLatLng(latitude, longitude)) {
    return NextResponse.json({ error: "Invalid coordinates" }, { status: 400 });
  }

  const userId = (session.user as any).id;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { hospital: true, donor: true, rider: true },
  });

  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  if (user.hospital) {
    await prisma.hospital.update({
      where: { id: user.hospital.id },
      data: { latitude, longitude },
    });
  } else if (user.donor) {
    await prisma.donor.update({
      where: { id: user.donor.id },
      data: { latitude, longitude },
    });
  } else if (user.rider) {
    await prisma.riderLocation.create({
      data: {
        riderId: user.rider.id,
        latitude,
        longitude,
      },
    });
  } else {
    return NextResponse.json({ error: "No profile found" }, { status: 400 });
  }

  return NextResponse.json({ success: true });
}
