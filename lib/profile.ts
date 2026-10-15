import { prisma } from "./prisma";

export async function getCurrentProfile(userId: string) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        hospital: true,
        donor: true,
        rider: {
          include: {
            bike: true,
          },
        },
        staff: true,
      },
    });

    if (!user) {
      if (userId.startsWith("dev-") || process.env.NEXT_PUBLIC_DEV_BYPASS_AUTH === "true") {
        return {
          user: {
            id: userId,
            email: "hospital@hemalink.org",
            role: "HOSPITAL",
          },
          role: "HOSPITAL",
          profile: {
            id: "demo-hosp-1",
            name: "Hôpital Central de Yaoundé",
            licenseNumber: "CMR-MINSANTE-2024-081",
            phone: "+237 222 23 40 50",
            address: "Boulevard du 20 Mai",
            city: "Yaoundé",
            latitude: 3.8667,
            longitude: 11.5167,
          },
        };
      }
      return null;
    }

    const profile = user.hospital || user.donor || user.rider || user.staff;
    if (!profile) return null;

    return {
      user,
      role: user.role,
      profile,
    };
  } catch (err) {
    if (userId.startsWith("dev-") || process.env.NEXT_PUBLIC_DEV_BYPASS_AUTH === "true") {
      return {
        user: {
          id: userId,
          email: "hospital@hemalink.org",
          role: "HOSPITAL",
        },
        role: "HOSPITAL",
        profile: {
          id: "demo-hosp-1",
          name: "Hôpital Central de Yaoundé",
          licenseNumber: "CMR-MINSANTE-2024-081",
          phone: "+237 222 23 40 50",
          address: "Boulevard du 20 Mai",
          city: "Yaoundé",
          latitude: 3.8667,
          longitude: 11.5167,
        },
      };
    }
    return null;
  }
}

export const bloodTypeLabels: Record<string, string> = {
  A_POSITIVE: "A+",
  A_NEGATIVE: "A−",
  B_POSITIVE: "B+",
  B_NEGATIVE: "B−",
  AB_POSITIVE: "AB+",
  AB_NEGATIVE: "AB−",
  O_POSITIVE: "O+",
  O_NEGATIVE: "O−",
};
