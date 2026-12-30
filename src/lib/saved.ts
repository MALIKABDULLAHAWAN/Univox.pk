/** What the visitor has saved: in their account, or on their device when signed out. */
import { cookies } from 'next/headers';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/session';
import { parseShortlist, SHORTLIST_COOKIE } from '@/lib/shortlist';

export async function getSaved() {
  const onDevice = parseShortlist((await cookies()).get(SHORTLIST_COOKIE)?.value);
  const user = await getCurrentUser();
  if (!user) return { signedIn: false, slugs: new Set(onDevice) };
  const rows = await prisma.savedUniversity.findMany({
    where: { userId: user.id },
    select: { university: { select: { slug: true } } },
    orderBy: { createdAt: 'desc' },
  });
  // Just after signing in, the device's list is still on its way to the account.
  return { signedIn: true, slugs: new Set([...onDevice, ...rows.map((r) => r.university.slug)]) };
}
