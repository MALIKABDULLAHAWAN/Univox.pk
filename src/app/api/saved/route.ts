import { z } from 'zod';
import { ApiError, readJson, requireUser, route } from '@/lib/api';
import { prisma } from '@/lib/prisma';

const schema = z.object({ universityId: z.string().min(1), saved: z.boolean() });

export const POST = route(async (request) => {
  const user = await requireUser();
  const { universityId, saved } = await readJson(request, schema);
  const key = { userId: user.id, universityId };
  if (!saved) {
    await prisma.savedUniversity.deleteMany({ where: key });
    return { saved };
  }
  if (!(await prisma.university.findUnique({ where: { id: universityId } }))) {
    throw new ApiError(404, 'University not found');
  }
  await prisma.savedUniversity.upsert({ where: { userId_universityId: key }, create: key, update: {} });
  return { saved };
});
