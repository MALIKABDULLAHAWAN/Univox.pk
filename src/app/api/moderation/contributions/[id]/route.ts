import { z } from 'zod';
import { ApiError, readJson, requireAdmin, route } from '@/lib/api';
import { publish } from '@/lib/contribution-store';
import { prisma } from '@/lib/prisma';
import { refreshPublicData } from '@/lib/public-cache';

const schema = z
  .object({ action: z.enum(['approve', 'reject', 'remove']), note: z.string().trim().max(500).optional() })
  .refine((v) => v.action === 'approve' || Boolean(v.note), { message: 'Give a reason', path: ['note'] });

/** An admin's word overrides the votes, either way. */
export const POST = route<{ params: Promise<{ id: string }> }>(async (request, { params }) => {
  const { id } = await params;
  await requireAdmin();
  const { action, note } = await readJson(request, schema);
  const item = await prisma.contribution.findUnique({ where: { id } });
  if (!item || item.status !== (action === 'remove' ? 'LIVE' : 'PENDING')) {
    throw new ApiError(404, 'This has already been decided. Reload the page.');
  }
  const rejected = { status: 'REJECTED' as const, adminNote: note, decidedAt: new Date() };

  await prisma.$transaction(async (tx) => {
    if (action === 'approve') {
      if (!(await publish(tx, item))) throw new ApiError(409, 'That course is already listed. Turn this one down instead.');
      return;
    }
    if (action === 'remove' && item.kind === 'COURSE') {
      if (item.isFix || !item.courseId) throw new ApiError(409, 'A correction cannot be removed');
      if (await tx.review.count({ where: { courseId: item.courseId } })) {
        throw new ApiError(409, 'Students have reviewed this course, so it stays listed');
      }
      await tx.contribution.updateMany({ where: { courseId: item.courseId, status: 'PENDING' }, data: rejected });
      await tx.course.delete({ where: { id: item.courseId } });
    }
    await tx.contribution.update({ where: { id }, data: rejected });
  });
  refreshPublicData();
});
