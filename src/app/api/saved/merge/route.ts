import { z } from 'zod';
import { readJson, requireUser, route } from '@/lib/api';
import { prisma } from '@/lib/prisma';
import { SHORTLIST_MAX } from '@/lib/shortlist';

const schema = z.object({ slugs: z.array(z.string().max(120)).max(SHORTLIST_MAX) });

/** Moves a shortlist made before signing in into the account. */
export const POST = route(async (request) => {
  const user = await requireUser();
  const { slugs } = await readJson(request, schema);
  const universities = await prisma.university.findMany({ where: { slug: { in: slugs } }, select: { id: true } });
  const { count } = await prisma.savedUniversity.createMany({
    data: universities.map((u) => ({ userId: user.id, universityId: u.id })),
    skipDuplicates: true,
  });
  return { added: count };
});
