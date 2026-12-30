import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { demoState, isDemo } from '@/lib/preview/demo';

/** The signed-in user as the database sees them now, not as the token remembers. */
export async function getCurrentUser() {
  if (isDemo()) return (await demoState()) === 'out' ? null : { id: 'preview', name: 'Preview', email: null, role: 'STUDENT' as const, deletedAt: null };
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return null;
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, name: true, email: true, role: true, deletedAt: true },
  });
  return user && !user.deletedAt ? user : null;
}

export function isModerator(user: { role: string }) {
  return user.role === 'MODERATOR' || user.role === 'ADMIN';
}

/** Pages a newcomer reaches first can ask for the sign-up form instead. */
export async function requirePageUser(returnTo: string, form: 'signin' | 'signup' = 'signin') {
  const user = await getCurrentUser();
  if (!user) redirect(`/auth/${form}?callbackUrl=${encodeURIComponent(returnTo)}`);
  return user;
}
