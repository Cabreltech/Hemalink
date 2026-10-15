import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const email = process.env.ADMIN_EMAIL || "cabcabrel@gmail.com";
  const password = process.env.ADMIN_PASSWORD || "hemalink237";

  try {
    await prisma.$executeRawUnsafe("CREATE EXTENSION IF NOT EXISTS postgis;");
    console.log("✅ PostGIS extension enabled.");
  } catch (e) {
    console.warn("⚠️ Note: PostGIS extension setup:", (e as any)?.message || e);
  }

  const passwordHash = await bcrypt.hash(password, 12);

  await prisma.user.upsert({
    where: { email },
    update: {
      passwordHash,
      role: "ADMIN",
      emailVerified: new Date(),
    },
    create: {
      email,
      passwordHash,
      role: "ADMIN",
      emailVerified: new Date(),
    },
  });

  console.log("✅ Admin user ready:", email);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
