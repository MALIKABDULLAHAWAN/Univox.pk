import { AffiliationDecision } from '@/components/ModerationActions';
import { prisma } from '@/lib/prisma';
import { requireAdminPage } from '@/lib/session';

export const dynamic = 'force-dynamic';

export default async function AdminCardsPage() {
  const user = await requireAdminPage();
  const affiliations = await prisma.affiliation.findMany({
    where: { status: 'PENDING', method: 'MODERATOR' },
    include: { university: true, user: { select: { email: true } } },
    orderBy: { createdAt: 'asc' },
    take: 50,
  });

  return (
    <>
      <h1 className="font-display text-3xl font-extrabold">Card checks</h1>
      <p className="text-sm text-text-muted">Verifying a student also publishes the reviews they wrote while waiting, if the filter passes them.</p>
      {affiliations.map((a) => (
        <article key={a.id} className="card space-y-3 p-5">
          <p className="text-sm font-medium">{a.university.name}</p>
          <p className="break-words text-sm">
            {a.user.email} · {a.note}
          </p>
          {a.proofFile && (
            <a href={`/api/evidence/${a.id}?kind=proof`} target="_blank" rel="noreferrer" className="text-sm text-primary">
              View card or voucher
            </a>
          )}
          {a.userId !== user.id && <AffiliationDecision affiliationId={a.id} />}
        </article>
      ))}
      {!affiliations.length && <p className="text-sm text-text-muted">Nothing waiting.</p>}
    </>
  );
}
