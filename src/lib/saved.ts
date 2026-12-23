/** What the signed-in visitor has saved, for the bookmark on each card. */
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/session';

export async function getSaved() {
  const user = await getCurrentUser();
  if (!user) return { signedIn: false, ids: new Set<string>() };
  const rows = await prisma.savedUniversity.findMany({ where: { userId: user.id }, select: { universityId: true } });
  return { signedIn: true, ids: new Set(rows.map((r) => r.universityId)) };
}
