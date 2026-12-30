import { z } from 'zod';
import { ApiError, readJson, requireAdmin, route } from '@/lib/api';
import { prisma } from '@/lib/prisma';

const schema = z.object({ email: z.string().trim().toLowerCase().email() });

/** Clears a student's department, so they can choose again. */
export const POST = route(async (request) => {
  await requireAdmin();
  const { email } = await readJson(request, schema);
  const { count } = await prisma.user.updateMany({ where: { email }, data: { departmentId: null } });
  if (!count) throw new ApiError(404, 'No account has that email');
});
