import { z } from 'zod';
import { ApiError, readJson, requireModerator, route } from '@/lib/api';
import { prisma } from '@/lib/prisma';
import { refreshPublicData } from '@/lib/public-cache';

const schema = z
  .object({
    action: z.enum(['approve', 'remove', 'request-evidence']),
    reason: z.string().trim().max(1000).optional(),
    /** Hash of the wording the moderator read. */
    hash: z.string(),
  })
  .refine((v) => v.action === 'approve' || Boolean(v.reason), { message: 'Give a reason', path: ['reason'] });

export const POST = route<{ params: Promise<{ id: string }> }>(async (request, { params }) => {
  const { id } = await params;
  const moderator = await requireModerator();
  const { action, reason, hash } = await readJson(request, schema);
  const review = await prisma.review.findUnique({ where: { id }, include: { user: { select: { deletedAt: true } } } });
  if (!review) throw new ApiError(404, 'Review not found');
  if (review.hash !== hash) throw new ApiError(409, 'The author changed this review. Reload and read it again.');
  if (review.userId === moderator.id) throw new ApiError(403, 'You cannot moderate your own review');

  // Someone may write while their card waits. Deleting an account removes the
  // verification with it, and leaves only reviews that had one.
  if (action === 'approve' && !review.user.deletedAt) {
    const author = await prisma.affiliation.findUnique({
      where: { userId_universityId: { userId: review.userId, universityId: review.universityId } },
      select: { status: true },
    });
    if (author?.status !== 'VERIFIED') throw new ApiError(409, 'Check this student\'s card first. Then you can approve the review.');
  }

  const status = action === 'approve' ? 'PUBLISHED' : action === 'remove' ? 'REJECTED' : 'PENDING';
  await prisma.$transaction([
    prisma.review.update({ where: { id: review.id }, data: { status } }),
    prisma.moderationAction.create({ data: { moderatorId: moderator.id, reviewId: review.id, action, reason } }),
    ...(action === 'request-evidence'
      ? []
      : [
          prisma.flag.updateMany({
            where: { reviewId: review.id, status: 'OPEN' },
            data: { status: action === 'approve' ? 'DISMISSED' : 'RESOLVED' },
          }),
        ]),
  ]);
  refreshPublicData();
});
