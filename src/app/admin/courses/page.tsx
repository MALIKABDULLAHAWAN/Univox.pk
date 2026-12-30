import ContributionCard from '@/components/ContributionCard';
import { ContributionDecision, ResetDepartment } from '@/components/ContributionActions';
import { adminReason } from '@/lib/contribution-rules';
import { prisma } from '@/lib/prisma';
import { requireAdminPage } from '@/lib/session';

export const dynamic = 'force-dynamic';

const include = {
  votes: { select: { agree: true, reason: true } },
  department: { select: { name: true, university: { select: { name: true } } } },
};

export default async function AdminCoursesPage() {
  await requireAdminPage();
  const [pending, live] = await Promise.all([
    prisma.contribution.findMany({ where: { status: 'PENDING' }, include, orderBy: { createdAt: 'asc' }, take: 100 }),
    // A correction changes an earlier item, so there is nothing of its own to remove.
    prisma.contribution.findMany({ where: { status: 'LIVE', NOT: { kind: 'COURSE', isFix: true } }, include, orderBy: { decidedAt: 'desc' }, take: 30 }),
  ]);
  const now = new Date();
  const queue = pending.map((item) => ({
    item,
    reason: adminReason({ disagree: item.votes.filter((v) => !v.agree).length, needsAdmin: item.needsAdmin, createdAt: item.createdAt }, now),
  }));
  // The ones only an admin can settle come first.
  queue.sort((a, b) => Number(Boolean(b.reason)) - Number(Boolean(a.reason)));
  const where = (d: (typeof pending)[number]['department']) => `${d.university.name}, ${d.name}`;

  return (
    <>
      <h1 className="font-display text-3xl font-semibold">Added by students</h1>
      {!queue.length && <p className="text-sm text-text-muted">Nothing is waiting.</p>}
      {queue.map(({ item, reason }) => (
        <ContributionCard key={item.id} item={item} note={where(item.department)}>
          <p className="text-sm font-semibold">{reason ?? 'Classmates are still voting. You can decide now.'}</p>
          <ContributionDecision id={item.id} />
        </ContributionCard>
      ))}
      {live.length > 0 && <h2 className="font-display text-xl font-semibold">Live</h2>}
      {live.map((item) => (
        <ContributionCard key={item.id} item={item} note={where(item.department)}>
          <ContributionDecision id={item.id} live />
        </ContributionCard>
      ))}
      <section className="card space-y-3 p-5">
        <h2 className="font-display text-xl font-semibold">Change a student&apos;s department</h2>
        <ResetDepartment />
      </section>
    </>
  );
}
