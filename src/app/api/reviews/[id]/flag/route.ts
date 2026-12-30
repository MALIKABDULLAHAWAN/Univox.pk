import { z } from 'zod';
import { ApiError, isDuplicate, readJson, requireUser, requireVerified, route } from '@/lib/api';
import { prisma } from '@/lib/prisma';
import { refreshPublicData } from '@/lib/public-cache';
import { REPORTS_TO_HIDE } from '@/lib/review-rules';

const schema = z.object({
  reason: z.enum(['SPAM', 'ABUSE', 'FALSE_INFO', 'PERSONAL_ATTACK', 'OTHER']),
  comment: z.string().trim().max(1000).optional(),
});

/** Enough reports hide the review until an admin decides. Fewer leave it visible. */
export const POST = route<{ params: Promise<{ id: string }> }>(async (request, { params }) => {
  const { id } = await params;
  const user = await requireUser();
  const input = await readJson(request, schema);
  const review = await prisma.review.findUnique({ where: { id } });
  if (!review || review.status !== 'PUBLISHED') throw new ApiError(404, 'Review not found');
  if (review.userId === user.id) throw new ApiError(400, 'You cannot flag your own review');
  await requireVerified(user.id, review.universityId);
  try {
    await prisma.flag.create({ data: { ...input, reviewId: review.id, userId: user.id } });
  } catch (error) {
    if (isDuplicate(error)) throw new ApiError(409, 'You already flagged this review');
    throw error;
  }
  if ((await prisma.flag.count({ where: { reviewId: review.id, status: 'OPEN' } })) >= REPORTS_TO_HIDE) {
    await prisma.review.updateMany({ where: { id: review.id, status: 'PUBLISHED' }, data: { status: 'FLAGGED' } });
    refreshPublicData();
  }
});
