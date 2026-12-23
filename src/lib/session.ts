import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

/** The signed-in user as the database sees them now, not as the token remembers. */
export async function getCurrentUser() {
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
  const user = await getCurrentUser();
  if (!user) redirect(`/auth/signin?callbackUrl=${encodeURIComponent(returnTo)}`);
  return user;
}
