import { prisma } from '@/lib/prisma';
import { refreshPublicData } from '@/lib/public-cache';
import { screenComment } from '@/lib/screening';

/**
 * Publishes what a student wrote while their card was waiting, once they are
 * verified. Reviews that reports or an admin have stopped stay where they are.
 */
export async function publishWaitingReviews(userId: string, universityId: string) {
  const waiting = await prisma.review.findMany({
    where: { userId, universityId, status: 'PENDING', actions: { none: {} }, flags: { none: { status: 'OPEN' } } },
    select: { id: true, comment: true, program: true },
  });
  const clean = waiting.filter((r) => screenComment(`${r.comment}\n${r.program ?? ''}`).outcome === 'clean');
  if (!clean.length) return;
  await prisma.review.updateMany({ where: { id: { in: clean.map((r) => r.id) }, status: 'PENDING' }, data: { status: 'PUBLISHED' } });
  refreshPublicData();
}
