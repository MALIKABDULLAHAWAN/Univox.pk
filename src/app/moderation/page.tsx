import { notFound } from 'next/navigation';
import { AffiliationDecision, ReviewDecision } from '@/components/ModerationActions';
import { prisma } from '@/lib/prisma';
import { isModerator, requirePageUser } from '@/lib/session';

export const dynamic = 'force-dynamic';

const card = 'card p-6 space-y-3';

export default async function ModerationPage() {
  const user = await requirePageUser('/moderation');
  if (!isModerator(user)) notFound();

  const [reviews, affiliations, takedowns] = await Promise.all([
    prisma.review.findMany({
      where: { OR: [{ status: 'PENDING' }, { flags: { some: { status: 'OPEN' } } }] },
      include: {
        university: true,
        evidence: true,
        flags: { where: { status: 'OPEN' } },
        user: { select: { deletedAt: true, affiliations: { select: { universityId: true, status: true } } } },
      },
      orderBy: { createdAt: 'asc' },
      take: 50,
    }),
    prisma.affiliation.findMany({
      where: { status: 'PENDING', method: 'MODERATOR' },
      include: { university: true, user: { select: { email: true } } },
      orderBy: { createdAt: 'asc' },
      take: 50,
    }),
    prisma.takedownRequest.findMany({ where: { resolvedAt: null }, orderBy: { createdAt: 'asc' }, take: 50 }),
  ]);

  const cardOf = (r: (typeof reviews)[number]) => r.user.affiliations.find((a) => a.universityId === r.universityId)?.status;
  const canApprove = (r: (typeof reviews)[number]) => Boolean(r.user.deletedAt) || cardOf(r) === 'VERIFIED';

  return (
    <div className="max-w-[960px] mx-auto px-4 lg:px-8 py-8 space-y-8">
      <h1 className="text-3xl font-display font-bold">Moderation Queue</h1>

      <section className="space-y-4">
        <h2 className="text-xl font-display">Reviews ({reviews.length})</h2>
        {reviews.map((r) => (
          <article key={r.id} className={card}>
            <p className="text-sm font-medium">{r.university.name} · {r.program} · {r.overallRating}/5 · {r.status === 'PENDING' ? 'New or edited' : 'Published, flagged'}</p>
            <p className="text-sm whitespace-pre-line break-words">{r.comment}</p>
            {!canApprove(r) && (
              <p className="text-sm font-bold">
                {cardOf(r) === 'REJECTED' ? "This student's card was not approved, so the review can't go up." : "Check this student's card first, under Enrolment checks below."}
              </p>
            )}
            {r.screeningNotes.length > 0 && <p className="text-sm text-star">Check: {r.screeningNotes.join('; ')}</p>}
            {r.flags.map((f) => <p key={f.id} className="text-sm text-danger">Flag: {f.reason.replace('_', ' ').toLowerCase()} {f.comment}</p>)}
            {r.evidence.map((e, i) => (
              <a key={e.id} href={`/api/evidence/${e.id}`} target="_blank" rel="noreferrer" className="inline-block mr-3 text-sm text-primary">Evidence {i + 1}</a>
            ))}
            {r.userId === user.id ? <p className="text-sm">Another moderator must decide your own review.</p> : <ReviewDecision reviewId={r.id} hash={r.hash} canApprove={canApprove(r)} />}
          </article>
        ))}
        {!reviews.length && <p className="text-sm text-text-muted">Nothing waiting.</p>}
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-display">Enrolment checks ({affiliations.length})</h2>
        {affiliations.map((a) => (
          <article key={a.id} className={card}>
            <p className="text-sm font-medium">{a.university.name}</p>
            <p className="text-sm">{a.user.email} · {a.note}</p>
            {a.proofFile && <a href={`/api/evidence/${a.id}?kind=proof`} target="_blank" rel="noreferrer" className="text-sm text-primary">View card or voucher</a>}
            {a.userId !== user.id && <AffiliationDecision affiliationId={a.id} />}
          </article>
        ))}
        {!affiliations.length && <p className="text-sm text-text-muted">Nothing waiting.</p>}
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-display">Takedown requests ({takedowns.length})</h2>
        {takedowns.map((t) => (
          <article key={t.id} className={card}>
            <p className="text-sm font-medium">{t.institution} · {t.name} · {t.officialEmail}</p>
            <p className="text-sm break-words">{t.reason}: {t.reviewUrl}</p>
            <p className="text-sm whitespace-pre-line break-words">{t.details}</p>
          </article>
        ))}
        {!takedowns.length && <p className="text-sm text-text-muted">Nothing waiting.</p>}
      </section>
    </div>
  );
}
