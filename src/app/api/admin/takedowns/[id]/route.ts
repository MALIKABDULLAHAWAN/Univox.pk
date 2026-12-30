import { z } from 'zod';
import { ApiError, readJson, requireAdmin, route } from '@/lib/api';
import { prisma } from '@/lib/prisma';

const schema = z.object({ handled: z.boolean() });

export const POST = route<{ params: Promise<{ id: string }> }>(async (request, { params }) => {
  const { id } = await params;
  await requireAdmin();
  const { handled } = await readJson(request, schema);
  const { count } = await prisma.takedownRequest.updateMany({ where: { id }, data: { resolvedAt: handled ? new Date() : null } });
  if (!count) throw new ApiError(404, 'Request not found');
});
