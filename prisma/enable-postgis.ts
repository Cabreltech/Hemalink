import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Enabling PostGIS extension on database...");
  await prisma.$executeRawUnsafe("CREATE EXTENSION IF NOT EXISTS postgis;");
  console.log("✅ PostGIS extension enabled successfully.");
}

main()
  .catch((e) => {
    console.error("❌ Failed to enable PostGIS:", e.message || e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
