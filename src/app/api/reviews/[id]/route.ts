import { z } from 'zod';
import { ApiError, readJson, requireUser, requireVerified, route } from '@/lib/api';
import { prisma } from '@/lib/prisma';
import { refreshPublicData } from '@/lib/public-cache';
import { hashReview, MAX_COMMENT_LENGTH, MIN_COMMENT_LENGTH } from '@/lib/review-rules';
import { screenComment } from '@/lib/screening';

const schema = z.object({ comment: z.string().trim().min(MIN_COMMENT_LENGTH).max(MAX_COMMENT_LENGTH) });

/** An edit adds a revision and sends the review back to moderation. */
export const PATCH = route<{ params: Promise<{ id: string }> }>(async (request, { params }) => {
  const { id } = await params;
  const user = await requireUser();
  const { comment } = await readJson(request, schema);
  const review = await prisma.review.findUnique({ where: { id } });
  if (!review || review.userId !== user.id) throw new ApiError(404, 'Review not found');
  if (review.status === 'REJECTED') throw new ApiError(409, 'A removed review cannot be edited');
  await requireVerified(user.id, review.universityId);

  const screening = screenComment(comment);
  if (screening.outcome === 'rephrase') {
    throw new ApiError(422, 'Please rephrase: your comment contains insulting language');
  }

  const createdAt = new Date();
  const hash = hashReview(
    {
      userId: review.userId,
      universityId: review.universityId,
      departmentId: review.departmentId,
      courseId: review.courseId,
      program: review.program ?? '',
      enrollmentYear: review.enrollmentYear ?? 0,
      ratings: {
        overall: review.overallRating,
        curriculum: review.curriculum ?? undefined,
        facilities: review.facilities ?? undefined,
        teaching: review.teaching ?? undefined,
        affordability: review.affordability ?? undefined,
      },
      comment,
      isAnonymous: review.isAnonymous,
    },
    createdAt
  );

  // Confirmations were for the old wording.
  await prisma.$transaction([
    prisma.confirmation.deleteMany({ where: { reviewId: review.id } }),
    prisma.review.update({
      where: { id: review.id },
      data: {
        comment,
        hash,
        status: 'PENDING',
        screeningNotes: screening.reasons,
        revisions: { create: { comment, hash, createdAt } },
      },
    }),
  ]);
  refreshPublicData();
});
