import { PrismaClient } from "@prisma/client";
import { DEFAULT_BATCHES } from "./constants";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

export async function getOrCreateProgramConfig() {
  let config = await prisma.programConfig.findUnique({
    where: { id: "default" },
  });

  if (!config) {
    config = await prisma.programConfig.upsert({
      where: { id: "default" },
      update: {},
      create: { id: "default" },
    });
  }

  return config;
}

export async function getActiveBatches() {
  const existingCount = await prisma.batch.count();
  if (existingCount === 0) {
    for (const b of DEFAULT_BATCHES) {
      await prisma.batch.upsert({
        where: { name: b.name },
        update: {},
        create: b,
      });
    }
  }

  return prisma.batch.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });
}

export async function getAllBatches() {
  await getActiveBatches();
  return prisma.batch.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });
}
