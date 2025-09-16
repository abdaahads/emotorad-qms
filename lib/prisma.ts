import { PrismaClient } from '@prisma/client';

// Use a global instance to avoid exhausting database connections during
// development due to hot reloading.  See https://www.prisma.io/docs/guides/performance-and-optimization/runtime
const globalForPrisma = globalThis as unknown as { prisma: PrismaClient | undefined };

export const prisma: PrismaClient =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'info', 'warn'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;