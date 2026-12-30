import { route } from '@/lib/api';
import { getMembership, waitingForVote } from '@/lib/contribution-store';
import { prisma } from '@/lib/prisma';
import { getCurrentUser, isAdmin } from '@/lib/session';

export const dynamic = 'force-dynamic';

/** The number on the bell, and where the bell leads. */
export const GET = route(async () => {
  const user = await getCurrentUser();
  if (!user) return { count: 0, href: null };
  if (isAdmin(user)) {
    return { count: await prisma.contribution.count({ where: { status: 'PENDING' } }), href: '/admin/courses' };
  }
  const membership = await getMembership(user);
  const count = membership?.verified
    ? await prisma.contribution.count({ where: waitingForVote(user.id, membership.department.id) })
    : 0;
  return { count, href: '/notifications' };
});
