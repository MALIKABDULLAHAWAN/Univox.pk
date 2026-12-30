import Link from 'next/link';
import { DeleteAccount, EditReview } from '@/components/DashboardActions';
import Button from '@/components/ui/Button';
import { prisma } from '@/lib/prisma';
import { CONFIRMATIONS_FOR_BADGE } from '@/lib/review-rules';
import { isAdmin, requirePageUser } from '@/lib/session';

export const dynamic = 'force-dynamic';

const card = 'card p-6 space-y-3';
const STATUS = { PENDING: 'Held for a check', PUBLISHED: 'Published', REJECTED: 'Removed', FLAGGED: 'Hidden after reports' };

export default async function DashboardPage() {
  const user = await requirePageUser('/dashboard');
  const [reviews, affiliations] = await Promise.all([
    prisma.review.findMany({
      where: { userId: user.id },
      include: {
        university: true,
        actions: { orderBy: { createdAt: 'desc' }, take: 1 },
        _count: { select: { confirmations: true, evidence: true, flags: { where: { status: 'RESOLVED' } } } },
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.affiliation.findMany({ where: { userId: user.id }, include: { university: true } }),
  ]);

  // A visible badge only. It does not weight any rating.
  const confirmed = reviews.filter((r) => r._count.confirmations >= CONFIRMATIONS_FOR_BADGE).length;
  const upheld = reviews.reduce((n, r) => n + r._count.flags, 0);
  const credibility = upheld > confirmed ? 'Under review' : confirmed >= 3 ? 'Trusted' : confirmed >= 1 ? 'Confirmed' : 'New';

  return (
    <div className="max-w-[960px] mx-auto px-4 lg:px-8 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-display font-bold">Dashboard</h1>
          <p className="text-sm text-text-muted">{user.name} · Credibility: {credibility}</p>
        </div>
        <div className="flex gap-2">
          <Button href="/saved" variant="secondary">Saved</Button>
          {isAdmin(user) && <Button href="/admin">Admin</Button>}
        </div>
      </div>

      {!isAdmin(user) && (
        <>
          <section className={card}>
            <h2 className="text-xl font-display font-medium">Verification</h2>
            {!affiliations.length && <p className="text-sm text-text-muted">You have not verified a university yet.</p>}
            {affiliations.map((a) => (
              <p key={a.id} className="text-sm">
                {a.university.name}: <strong>{a.status === 'VERIFIED' ? 'Verified' : a.status === 'PENDING' ? 'Waiting' : 'Not approved'}</strong>
              </p>
            ))}
            <Link href="/review/new" className="text-sm text-primary">Verify or write a review</Link>
          </section>

          <section className="space-y-4">
            <h2 className="text-xl font-display font-medium">My reviews</h2>
            {!reviews.length && <p className="text-sm text-text-muted">You have not written any reviews yet.</p>}
            {reviews.map((r) => (
              <article key={r.id} className={card}>
                <div className="flex flex-wrap justify-between gap-2 text-sm">
                  <strong>{r.university.name} · {r.program} · {r.academicYear}</strong>
                  <span>{STATUS[r.status]}</span>
                </div>
                <p className="text-sm whitespace-pre-line break-words">{r.comment}</p>
                <p className="text-xs text-text-muted">
                  {r.overallRating}/5 · {r._count.confirmations} confirmations · {r._count.evidence} evidence files
                </p>
                {r.actions[0]?.reason && <p className="text-sm">Note from univox: {r.actions[0].reason}</p>}
                {r.status !== 'REJECTED' && (
                  <EditReview reviewId={r.id} comment={r.comment} canAddEvidence={(r.status === 'PENDING' || r.status === 'PUBLISHED') && r._count.evidence < 3} />
                )}
              </article>
            ))}
          </section>
        </>
      )}

      <section className={card}>
        <h2 className="text-xl font-display font-medium">Account</h2>
        <DeleteAccount />
      </section>
    </div>
  );
}
