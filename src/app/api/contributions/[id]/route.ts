import { ApiError, requireUser, route } from '@/lib/api';
import { prisma } from '@/lib/prisma';

/** Takes back something of your own that is still waiting. */
export const DELETE = route<{ params: Promise<{ id: string }> }>(async (_request, { params }) => {
  const { id } = await params;
  const user = await requireUser();
  const { count } = await prisma.contribution.deleteMany({ where: { id, userId: user.id, status: 'PENDING' } });
  if (!count) throw new ApiError(404, 'Nothing to take back');
});
