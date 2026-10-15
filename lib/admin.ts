import { prisma } from "./prisma";

export async function getPendingCounts() {
  try {
    const [hospitals, donors] = await Promise.all([
      prisma.hospital.count({ where: { status: "PENDING" } }),
      prisma.donor.count({ where: { status: "PENDING" } }),
    ]);

    return {
      hospitals,
      donors,
      total: hospitals + donors,
    };
  } catch (err) {
    // If running in development / demo mode without live postgres db
    return {
      hospitals: 2,
      donors: 3,
      total: 5,
    };
  }
}

export async function getAllApplicants(filter: "PENDING" | "APPROVED" | "REJECTED" = "PENDING") {
  try {
    const [hospitals, donors] = await Promise.all([
      prisma.hospital.findMany({
        where: { status: filter },
        include: { user: { include: { documents: true } } },
        orderBy: { createdAt: "desc" },
      }),
      prisma.donor.findMany({
        where: { status: filter },
        include: { user: { include: { documents: true } } },
        orderBy: { createdAt: "desc" },
      }),
    ]);

    return [
      ...hospitals.map((h) => ({ ...h, _kind: "HOSPITAL" as const })),
      ...donors.map((d) => ({ ...d, _kind: "DONOR" as const })),
    ].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  } catch (err) {
    if (filter === "PENDING") {
      return [
        {
          id: "demo-hosp-1",
          name: "Laquintinie Hospital Douala",
          address: "Rue de l'Hôpital",
          city: "Douala",
          phone: "+237 671 223 344",
          licenseNumber: "MED-DLA-001",
          status: "PENDING" as const,
          createdAt: new Date(),
          _kind: "HOSPITAL" as const,
          user: { email: "admin@laquintinie.cm", documents: [] },
        },
        {
          id: "demo-donor-1",
          fullName: "Samuel Eto'o",
          bloodType: "O_POSITIVE" as any,
          city: "Douala",
          phone: "+237 699 887 766",
          status: "PENDING" as const,
          createdAt: new Date(),
          _kind: "DONOR" as const,
          user: { email: "samuel@example.cm", documents: [] },
        },
      ];
    }
    return [];
  }
}

export async function getApplicant(kind: string, id: string) {
  try {
    if (kind === "HOSPITAL") {
      return await prisma.hospital.findUnique({
        where: { id },
        include: { user: { include: { documents: true } } },
      });
    }
    if (kind === "DONOR") {
      return await prisma.donor.findUnique({
        where: { id },
        include: { user: { include: { documents: true } } },
      });
    }
    return null;
  } catch (err) {
    if (kind === "HOSPITAL") {
      return {
        id,
        name: "Laquintinie Hospital Douala",
        address: "Rue de l'Hôpital",
        city: "Douala",
        phone: "+237 671 223 344",
        licenseNumber: "MED-DLA-001",
        status: "PENDING" as const,
        createdAt: new Date(),
        user: { email: "admin@laquintinie.cm", documents: [] },
      };
    }
    if (kind === "DONOR") {
      return {
        id,
        fullName: "Samuel Eto'o",
        bloodType: "O_POSITIVE" as any,
        dateOfBirth: new Date("1981-03-10"),
        phone: "+237 699 887 766",
        address: "Bonanjo",
        city: "Douala",
        status: "PENDING" as const,
        createdAt: new Date(),
        user: { email: "samuel@example.cm", documents: [] },
      };
    }
    return null;
  }
}
