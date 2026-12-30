import { ApiError, isDuplicate, requireOwnDepartment, requireUser, requireVerified, route } from '@/lib/api';
import { prisma } from '@/lib/prisma';
import { refreshPublicData } from '@/lib/public-cache';

export const POST = route<{ params: Promise<{ id: string }> }>(async (_request, { params }) => {
  const { id } = await params;
  const user = await requireUser();
  const review = await prisma.review.findUnique({ where: { id } });
  if (!review || review.status !== 'PUBLISHED') throw new ApiError(404, 'Review not found');
  if (review.userId === user.id) throw new ApiError(400, 'You cannot confirm your own review');
  await requireVerified(user.id, review.universityId);
  requireOwnDepartment(user, review.departmentId);
  try {
    await prisma.confirmation.create({ data: { reviewId: review.id, userId: user.id } });
  } catch (error) {
    if (isDuplicate(error)) throw new ApiError(409, 'You already confirmed this review');
    throw error;
  }
  refreshPublicData();
});
