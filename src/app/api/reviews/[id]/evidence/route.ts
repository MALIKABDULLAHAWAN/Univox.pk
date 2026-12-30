import { ApiError, requireOwnDepartment, requireUser, route } from '@/lib/api';
import { prisma } from '@/lib/prisma';
import { saveImage } from '@/lib/storage';

const MAX_FILES = 3;

export const POST = route<{ params: Promise<{ id: string }> }>(async (request, { params }) => {
  const { id } = await params;
  const user = await requireUser();
  const review = await prisma.review.findUnique({ where: { id }, include: { evidence: true } });
  if (!review || review.userId !== user.id) throw new ApiError(404, 'Review not found');
  requireOwnDepartment(user, review.departmentId);
  if (review.status !== 'PENDING' && review.status !== 'PUBLISHED') throw new ApiError(409, 'Evidence cannot be added to this review');
  if (review.evidence.length >= MAX_FILES) throw new ApiError(409, `At most ${MAX_FILES} images per review`);

  const form = await request.formData().catch(() => null);
  const file = form?.get('file');
  if (!(file instanceof File)) throw new ApiError(400, 'Choose an image to upload');

  const saved = await saveImage(file);
  await prisma.evidence.create({ data: { reviewId: review.id, fileUrl: saved.name, mimeType: saved.mimeType } });
});
