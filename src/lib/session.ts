import { getServerSession } from 'next-auth';
import { notFound, redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

/** The signed-in user as the database sees them now, not as the token remembers. */
export async function getCurrentUser() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return null;
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, name: true, email: true, role: true, deletedAt: true, departmentId: true },
  });
  return user && !user.deletedAt ? user : null;
}

export function isAdmin(user: { role: string }) {
  return user.role === 'ADMIN';
}

/**
 * Every admin page calls this before reading anything. To everyone else, signed
 * in or not, the page does not exist.
 */
export async function requireAdminPage() {
  const user = await getCurrentUser();
  if (!user || !isAdmin(user)) notFound();
  return user;
}

/** Pages a newcomer reaches first can ask for the sign-up form instead. */
export async function requirePageUser(returnTo: string, form: 'signin' | 'signup' = 'signin') {
  const user = await getCurrentUser();
  if (!user) redirect(`/auth/${form}?callbackUrl=${encodeURIComponent(returnTo)}`);
  return user;
}
