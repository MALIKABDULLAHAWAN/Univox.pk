import { z } from 'zod';
import { ApiError, readJson, requireOwnDepartment, requireReviewer, requireUser, route } from '@/lib/api';
import { prisma } from '@/lib/prisma';
import { refreshPublicData } from '@/lib/public-cache';
import { hashReview, MAX_COMMENT_LENGTH, MIN_COMMENT_LENGTH, REPORTS_TO_HIDE, statusForReview } from '@/lib/review-rules';
import { rephraseMessage, screenComment } from '@/lib/screening';

const schema = z.object({ comment: z.string().trim().min(MIN_COMMENT_LENGTH).max(MAX_COMMENT_LENGTH) });

/** An edit adds a revision and is checked like a new review. */
export const PATCH = route<{ params: Promise<{ id: string }> }>(async (request, { params }) => {
  const { id } = await params;
  const user = await requireUser();
  const { comment } = await readJson(request, schema);
  const review = await prisma.review.findUnique({
    where: { id },
    include: {
      flags: { where: { status: 'OPEN' }, select: { id: true } },
      actions: { orderBy: { createdAt: 'desc' }, take: 1, select: { action: true } },
    },
  });
  if (!review || review.userId !== user.id) throw new ApiError(404, 'Review not found');
  if (review.status === 'REJECTED') throw new ApiError(409, 'A removed review cannot be edited');
  const { verified } = await requireReviewer(user.id, review.universityId);
  requireOwnDepartment(user, review.departmentId);

  const screening = screenComment(`${comment}\n${review.program ?? ''}`);
  if (screening.outcome === 'rephrase') throw new ApiError(422, rephraseMessage(screening));
  const status = statusForReview({
    verified,
    outcome: screening.outcome,
    heldBack:
      review.status === 'FLAGGED' || review.flags.length >= REPORTS_TO_HIDE || review.actions[0]?.action === 'request-evidence',
  });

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
        status,
        screeningNotes: screening.reasons,
        revisions: { create: { comment, hash, createdAt } },
      },
    }),
  ]);
  refreshPublicData();
  return { success: true, status, reasons: screening.reasons };
});
