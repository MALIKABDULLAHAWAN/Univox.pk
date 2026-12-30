import Link from 'next/link';
import type { Prisma } from '@prisma/client';
import { ReviewDecision } from '@/components/ModerationActions';
import { prisma } from '@/lib/prisma';
import { requireAdminPage } from '@/lib/session';

export const dynamic = 'force-dynamic';

const PAGE_SIZE = 50;
const VIEWS: Record<string, { label: string; where: Prisma.ReviewWhereInput }> = {
  held: { label: 'Held', where: { status: 'PENDING' } },
  reported: { label: 'Reported', where: { flags: { some: { status: 'OPEN' } } } },
  published: { label: 'Published', where: { status: 'PUBLISHED' } },
  removed: { label: 'Removed', where: { status: 'REJECTED' } },
};
const STATUS = { PENDING: 'Held', PUBLISHED: 'Published', REJECTED: 'Removed', FLAGGED: 'Hidden after reports' };

export default async function AdminReviewsPage(props: { searchParams: Promise<{ view?: string; q?: string; id?: string }> }) {
  const user = await requireAdminPage();
  const { view = 'held', q = '', id } = await props.searchParams;
  const current = Object.hasOwn(VIEWS, view) ? view : 'held';
  const search = q.trim();

  // A link from a removal request shows that one review, whatever its state.
  const where: Prisma.ReviewWhereInput = id
    ? { id }
    : {
        ...VIEWS[current].where,
        ...(search
          ? {
              OR: [
                { comment: { contains: search, mode: 'insensitive' } },
                { university: { name: { contains: search, mode: 'insensitive' } } },
                { university: { slug: search.toLowerCase() } },
              ],
            }
          : {}),
      };

  const [reviews, total] = await Promise.all([
    prisma.review.findMany({
      where,
      include: {
        university: true,
        evidence: true,
        flags: { where: { status: 'OPEN' } },
        user: { select: { deletedAt: true, affiliations: { select: { universityId: true, status: true } } } },
      },
      // Queues are worked oldest first; the published list is read newest first.
      orderBy: { createdAt: current === 'published' || current === 'removed' ? 'desc' : 'asc' },
      take: PAGE_SIZE,
    }),
    prisma.review.count({ where }),
  ]);

  const cardOf = (r: (typeof reviews)[number]) => r.user.affiliations.find((a) => a.universityId === r.universityId)?.status;
  const canApprove = (r: (typeof reviews)[number]) => Boolean(r.user.deletedAt) || cardOf(r) === 'VERIFIED';

  return (
    <>
      <h1 className="font-display text-3xl font-semibold">Reviews</h1>
      <div className="flex flex-wrap gap-2">
        {Object.entries(VIEWS).map(([key, v]) => (
          <Link
            key={key}
            href={`/admin/reviews?view=${key}`}
            prefetch={false}
            aria-current={!id && key === current ? 'page' : undefined}
            className={`inline-flex min-h-11 items-center rounded-md px-4 text-sm font-semibold ${!id && key === current ? 'bg-primary text-on-primary' : 'bg-surface-muted'}`}
          >
            {v.label}
          </Link>
        ))}
      </div>
      <form action="/admin/reviews" className="flex gap-2">
        <input type="hidden" name="view" value={current} />
        <input name="q" defaultValue={search} aria-label="Search reviews" placeholder="University or words in the review" className="field min-w-0 flex-1" />
        <button className="min-h-11 rounded-md border border-border px-5 text-sm font-semibold">Search</button>
      </form>
      {total > reviews.length && <p className="text-sm text-text-muted">Showing {reviews.length} of {total}. Search to narrow.</p>}

      {reviews.map((r) => (
        <article key={r.id} className="card space-y-3 p-5">
          <p className="text-sm font-medium">
            {r.university.name} · {r.program} · {r.overallRating}/5 · {STATUS[r.status]}
          </p>
          <p className="whitespace-pre-line break-words text-sm">{r.comment}</p>
          {!canApprove(r) && (
            <p className="text-sm font-semibold">
              {cardOf(r) === 'REJECTED' ? "This student's card was not approved, so the review can't go up." : "Check this student's card first, under Card checks."}
            </p>
          )}
          {r.screeningNotes.length > 0 && <p className="text-sm text-star">Filter: {r.screeningNotes.join('; ')}</p>}
          {r.flags.map((f) => (
            <p key={f.id} className="text-sm text-danger">
              Report: {f.reason.replace('_', ' ').toLowerCase()} {f.comment}
            </p>
          ))}
          {r.evidence.map((e, i) => (
            <a key={e.id} href={`/api/evidence/${e.id}`} target="_blank" rel="noreferrer" className="mr-3 inline-block text-sm text-primary">
              Evidence {i + 1}
            </a>
          ))}
          {r.userId === user.id ? (
            <p className="text-sm">Another admin must decide your own review.</p>
          ) : (
            <ReviewDecision reviewId={r.id} hash={r.hash} status={r.status} canApprove={canApprove(r)} />
          )}
        </article>
      ))}
      {!reviews.length && <p className="text-sm text-text-muted">Nothing here.</p>}
    </>
  );
}
