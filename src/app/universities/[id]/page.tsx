import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ExternalLink } from 'lucide-react';
import Button from '@/components/ui/Button';
import ScoreRing from '@/components/ui/ScoreRing';
import ReviewList from '@/components/ReviewList';
import SaveButton from '@/components/SaveButton';
import TierBadge from '@/components/TierBadge';
import { formatPkr, getPublishedReviews, getUniversitySummaries } from '@/lib/data';
import { prisma } from '@/lib/prisma';
import { MIN_REVIEWS_THRESHOLD } from '@/lib/ranking';
import { getCurrentUser } from '@/lib/session';

export const dynamic = 'force-dynamic';

const TABS = [
  ['overview', 'Overview'],
  ['reviews', 'Student Reviews'],
  ['fees', 'Fees & Scholarships'],
  ['departments', 'Departments'],
] as const;

const card = 'bg-surface border border-border rounded-[24px] p-6';

export default async function UniversityPage(props: { params: Promise<{ id: string }>; searchParams: Promise<{ tab?: string; dept?: string }> }) {
  const params = await props.params;
  const searchParams = await props.searchParams;
  const summary = (await getUniversitySummaries()).find((u) => u.slug === params.id);
  if (!summary) notFound();
  const university = await prisma.university.findUniqueOrThrow({
    where: { id: summary.id },
    include: {
      fees: { orderBy: { programName: 'asc' } },
      scholarships: true,
      departments: { orderBy: { name: 'asc' }, include: { _count: { select: { reviews: { where: { status: 'PUBLISHED' } } } } } },
    },
  });
  const user = await getCurrentUser();
  const saved = user
    ? Boolean(await prisma.savedUniversity.findUnique({ where: { userId_universityId: { userId: user.id, universityId: summary.id } } }))
    : false;

  const tab = TABS.find(([id]) => id === searchParams.tab)?.[0] ?? 'overview';
  const base = `/universities/${summary.slug}`;
  const deptQuery = searchParams.dept?.toLowerCase() ?? '';

  return (
    <div className="max-w-[1280px] mx-auto px-4 lg:px-8 py-8">
      <header className={`${card} mb-6 flex flex-col md:flex-row md:items-center justify-between gap-6`}>
        <div>
          <div className="flex items-center gap-3 flex-wrap mb-1">
            <TierBadge tier={summary.tier} />
            <span className="text-sm text-text-muted">{summary.city}</span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-serif font-bold">{summary.name}</h1>
          <p className="text-sm text-text-muted mt-1">{summary.feeRange}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <ScoreRing score={summary.score ?? undefined} reviewCount={summary.reviewCount} size="lg" />
          <span className="text-sm font-bold">{summary.reviewCount} verified reviews</span>
          <Button href={`/review/new?university=${summary.slug}`}>Write a Review</Button>
          <Button href={`/compare?u=${summary.slug}`} variant="secondary">Compare</Button>
          <SaveButton universityId={summary.id} initialSaved={saved} signedIn={Boolean(user)} />
        </div>
      </header>

      <nav aria-label="University sections" className="flex gap-2 border-b border-border mb-6 overflow-x-auto">
        {TABS.map(([id, label]) => (
          <Link
            key={id}
            href={`${base}?tab=${id}`}
            aria-current={tab === id ? 'page' : undefined}
            className={`px-5 py-3 text-sm font-medium border-b-2 whitespace-nowrap ${tab === id ? 'border-primary text-primary' : 'border-transparent text-text-muted'}`}
          >
            {label}
          </Link>
        ))}
      </nav>

      {tab === 'overview' && (
        <div className="space-y-6">
          {university.description && (
            <section className={card}>
              <h2 className="font-serif text-xl font-medium mb-3">About</h2>
              <p className="leading-relaxed">{university.description}</p>
              {university.websiteUrl && (
                <a href={university.websiteUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sm text-primary mt-3">
                  Official website <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </section>
          )}
          <section className={card}>
            <h2 className="font-serif text-xl font-medium mb-4">Score Breakdown</h2>
            {summary.breakdown ? (
              <ul className="space-y-4">
                {[
                  ['Cost and affordability (30%)', summary.breakdown.cost],
                  ['Student reviews (35%)', summary.breakdown.reviews],
                  ['Scholarships (15%)', summary.breakdown.scholarships],
                  ['Facilities (20%)', summary.breakdown.infrastructure],
                ].map(([label, value]) => (
                  <li key={label as string}>
                    <div className="flex justify-between text-sm">
                      <span>{label}</span>
                      <span className="font-bold text-primary">{value}/100</span>
                    </div>
                    <div className="h-2.5 bg-surface-muted rounded-full overflow-hidden">
                      <div className="h-full bg-primary" style={{ width: `${value}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-text-muted">A score appears once {MIN_REVIEWS_THRESHOLD} verified students have reviewed, if a fee is listed.</p>
            )}
          </section>
        </div>
      )}

      {tab === 'reviews' && <ReviewList reviews={await getPublishedReviews({ universityId: summary.id }, { take: 100 })} />}

      {tab === 'fees' && (
        <div className="space-y-6">
          <section className={card}>
            <h2 className="font-serif text-xl font-medium mb-2">Program fees</h2>
            {!university.fees.length && <p className="text-sm text-text-muted">No fees listed yet.</p>}
            <ul className="divide-y divide-border">
              {university.fees.map((fee) => (
                <li key={fee.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="font-medium">{fee.programName}</div>
                    <div className="text-xs text-text-muted">
                      {fee.lastVerified
                        ? `Last verified ${fee.lastVerified.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}`
                        : 'Not yet checked against the official schedule'}
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="font-bold text-primary">{formatPkr(fee.amount)} / year</span>
                    {fee.sourceUrl && (
                      <a href={fee.sourceUrl} target="_blank" rel="noreferrer" className="text-xs text-text-muted inline-flex items-center gap-1 min-h-11">
                        Source <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </section>
          <section className={card}>
            <h2 className="font-serif text-xl font-medium mb-2">Scholarships</h2>
            <p className="text-xs text-text-muted mb-3">Not yet checked with the university. Confirm before you rely on it.</p>
            {!university.scholarships.length && <p className="text-sm text-text-muted">None listed yet.</p>}
            <ul className="space-y-3">
              {university.scholarships.map((s) => (
                <li key={s.id}>
                  <div className="font-medium">{s.title}</div>
                  <div className="text-sm text-text-muted">{s.coverage}</div>
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}

      {tab === 'departments' && (
        <div className="space-y-4">
          <form action={base} method="get" className="flex gap-2">
            <input type="hidden" name="tab" value="departments" />
            <input name="dept" defaultValue={searchParams.dept} aria-label="Search departments" placeholder="e.g. Computer Science" className="flex-1 h-11 px-4 rounded-[12px] bg-surface border border-border" />
            <Button type="submit" variant="secondary">Search</Button>
          </form>
          {university.departments
            .filter((d) => d.name.toLowerCase().includes(deptQuery))
            .map((d) => (
              <Link key={d.id} href={`${base}/departments/${d.slug}`} className={`${card} block hover:border-primary`}>
                <h3 className="font-medium">{d.name}</h3>
                <p className="text-xs text-text-muted">{d._count.reviews} verified reviews</p>
              </Link>
            ))}
        </div>
      )}
    </div>
  );
}
