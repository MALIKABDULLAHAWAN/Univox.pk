/** Rate limits are counted in the database so every server instance shares them. */
import { prisma } from '@/lib/prisma';
import { rateWindow } from '@/lib/rate-limit';

export async function allowRequest(scope: string, caller: string, limit: number, windowMs: number) {
  const { key, expiresAt } = rateWindow(scope, caller, windowMs);
  const { count } = await prisma.rateLimit.upsert({
    where: { key },
    create: { key, count: 1, expiresAt },
    update: { count: { increment: 1 } },
  });
  // Now and then, clear out finished windows.
  if (Math.random() < 0.01) await prisma.rateLimit.deleteMany({ where: { expiresAt: { lt: new Date() } } });
  return count <= limit;
}
