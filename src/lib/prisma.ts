import { PrismaClient } from '@prisma/client';
import { applyDatabaseEnv } from '@/lib/server-env';
import demo from '@/lib/preview/client';
import { isDemo } from '@/lib/preview/demo';

applyDatabaseEnv();

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

export const prisma = isDemo() ? (demo as unknown as PrismaClient) : globalForPrisma.prisma || new PrismaClient();

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;
