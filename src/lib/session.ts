import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import { isDemo } from '@/lib/preview/demo';
import { prisma } from '@/lib/prisma';

/** The signed-in user as the database sees them now, not as the token remembers. */
export async function getCurrentUser() {
  if (isDemo()) return null;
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

export async function requirePageUser(returnTo: string) {
  // Preview only: show the review screens without an account.
  if (isDemo() && returnTo.startsWith('/review/new')) {
    return { id: 'preview', name: 'Preview', email: null, role: 'USER' as const, deletedAt: null };
  }
  const user = await getCurrentUser();
  if (!user) redirect(`/auth/signin?callbackUrl=${encodeURIComponent(returnTo)}`);
  return user;
}
