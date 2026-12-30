import { z } from 'zod';
import { ApiError, readJson, requireAdmin, route } from '@/lib/api';
import { prisma } from '@/lib/prisma';
import { publishWaitingReviews } from '@/lib/publish';
import { deleteImage } from '@/lib/storage';

const schema = z.object({ action: z.enum(['approve', 'reject']) });

/** The uploaded card or voucher is deleted as soon as a decision is made. */
export const POST = route<{ params: Promise<{ id: string }> }>(async (request, { params }) => {
  const { id } = await params;
  const admin = await requireAdmin();
  const { action } = await readJson(request, schema);
  const affiliation = await prisma.affiliation.findUnique({ where: { id } });
  if (!affiliation || affiliation.status !== 'PENDING') throw new ApiError(404, 'Request not found');
  if (affiliation.userId === admin.id) throw new ApiError(403, 'You cannot verify yourself');
  await prisma.affiliation.update({
    where: { id: affiliation.id },
    data: {
      status: action === 'approve' ? 'VERIFIED' : 'REJECTED',
      decidedAt: new Date(),
      proofFile: null,
      proofMimeType: null,
    },
  });
  // A rejected student has no department there, and can choose again.
  if (action === 'reject') {
    await prisma.user.updateMany({
      where: { id: affiliation.userId, department: { universityId: affiliation.universityId } },
      data: { departmentId: null },
    });
  }
  if (affiliation.proofFile) await deleteImage(affiliation.proofFile);
  if (action === 'approve') await publishWaitingReviews(affiliation.userId, affiliation.universityId);
});
