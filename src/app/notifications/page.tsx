import Link from 'next/link';
import { redirect } from 'next/navigation';
import ContributionCard from '@/components/ContributionCard';
import { VoteButtons, Withdraw } from '@/components/ContributionActions';
import Button from '@/components/ui/Button';
import { getMembership, waitingForVote } from '@/lib/contribution-store';
import { prisma } from '@/lib/prisma';
import { isAdmin, requirePageUser } from '@/lib/session';

export const dynamic = 'force-dynamic';

const STATUS = { PENDING: 'Being voted on', LIVE: 'Live on the site', REJECTED: 'Not published' };
const votes = { select: { agree: true, reason: true } };

export default async function NotificationsPage() {
  const user = await requirePageUser('/notifications');
  if (isAdmin(user)) redirect('/admin/courses');
  const membership = await getMembership(user);
  const [waiting, mine] = await Promise.all([
    membership?.verified
      ? prisma.contribution.findMany({ where: waitingForVote(user.id, membership.department.id), include: { votes }, orderBy: { createdAt: 'asc' }, take: 50 })
      : [],
    prisma.contribution.findMany({ where: { userId: user.id }, include: { votes }, orderBy: { createdAt: 'desc' }, take: 50 }),
  ]);
  const departmentHref = membership && `/universities/${membership.department.university.slug}/departments/${membership.department.slug}`;

  return (
    <div className="mx-auto max-w-2xl space-y-4 px-4 py-5">
      <h1 className="font-display text-3xl font-extrabold">Notifications</h1>

      {!membership?.verified && (
        <div className="card space-y-3 p-5">
          <p className="text-sm">
            {membership ? 'Once you are verified, what your classmates add shows here for your vote.' : 'Choose your department to see what your classmates add.'}
          </p>
          <Button href={membership ? '/review/new' : '/dashboard?tab=settings'}>{membership ? 'Verify' : 'Open Settings'}</Button>
        </div>
      )}

      {membership?.verified && !waiting.length && !mine.length && <p className="card p-5 text-sm text-text-muted">Nothing new.</p>}

      {membership && waiting.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-display text-lg font-extrabold">Is this part of your studies?</h2>
          <p className="text-sm text-text-muted">
            Added in <Link href={departmentHref!} className="font-bold text-primary">{membership.department.name}</Link>. Agree only if you know it is right.
          </p>
          {waiting.map((item) => (
            <ContributionCard key={item.id} item={item}>
              <VoteButtons id={item.id} />
            </ContributionCard>
          ))}
        </section>
      )}

      {mine.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-display text-lg font-extrabold">What you added</h2>
          {mine.map((item) => (
            <ContributionCard key={item.id} item={item} note={STATUS[item.status]}>
              {item.adminNote && <p className="text-sm">Note: {item.adminNote}</p>}
              {item.status === 'PENDING' && <Withdraw id={item.id} />}
            </ContributionCard>
          ))}
        </section>
      )}
    </div>
  );
}
