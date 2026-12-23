import type { Metadata } from 'next';
import Link from 'next/link';
import FilterForm from '@/components/FilterForm';
import TierBadge from '@/components/TierBadge';
import ScoreRing from '@/components/ui/ScoreRing';
import { getUniversitySummaries } from '@/lib/data';
import { filterUniversities, parseFilters } from '@/lib/filters';
import { MIN_REVIEWS_THRESHOLD } from '@/lib/ranking';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Rankings · UniVox PK' };

export default async function RankingsPage(props: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const searchParams = await props.searchParams;
  const all = await getUniversitySummaries();
  const filters = parseFilters(searchParams);
  const results = filterUniversities(all, filters);
  // A rank is a place among all scored universities, so filtering does not renumber it.
  const order = all.filter((u) => u.score !== null).sort((a, b) => b.score! - a.score!);
  const ranks = new Map(order.map((u) => [u.id, order.findIndex((o) => o.score === u.score) + 1]));

  return (
    <div className="max-w-[960px] mx-auto px-4 lg:px-8 py-8">
      <h1 className="text-3xl font-serif font-bold mb-2">Budget-Adjusted Rankings</h1>
      <p className="text-text-muted mb-6">
        A university is ranked once {MIN_REVIEWS_THRESHOLD} verified students have reviewed it.{' '}
        <Link href="/rankings/method" className="text-primary">How this score works</Link>
      </p>
      <FilterForm
        action="/rankings"
        filters={filters}
        cities={[...new Set(all.map((u) => u.city))].sort()}
        programs={[...new Set(all.flatMap((u) => u.programs))].sort()}
      />
      <ol className="space-y-4">
        {results.map((u) => (
          <li key={u.id} className="bg-surface border border-border rounded-[24px] p-5 flex items-center gap-4">
            <span className="w-10 text-center font-bold text-primary">{ranks.has(u.id) ? `#${ranks.get(u.id)}` : 'New'}</span>
            <ScoreRing score={u.score ?? undefined} reviewCount={u.reviewCount} size="sm" />
            <div className="flex-1 min-w-0">
              <h2 className="font-semibold">
                <Link href={`/universities/${u.slug}`} className="hover:text-primary">{u.name}</Link>
              </h2>
              <p className="text-sm text-text-muted">{u.city} · {u.feeRange} · {u.reviewCount} reviews</p>
              {u.breakdown && (
                <p className="text-xs text-text-muted">
                  Cost {u.breakdown.cost} · Reviews {u.breakdown.reviews} · Scholarships {u.breakdown.scholarships} · Facilities {u.breakdown.infrastructure}
                </p>
              )}
            </div>
            <TierBadge tier={u.tier} />
          </li>
        ))}
      </ol>
      {!results.length && <p className="text-center text-text-muted py-12">No university matches these filters.</p>}
    </div>
  );
}
