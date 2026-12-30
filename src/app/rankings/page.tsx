import type { Metadata } from 'next';
import Link from 'next/link';
import Avatar from '@/components/Avatar';
import FilterForm from '@/components/FilterForm';
import UncheckedNote from '@/components/UncheckedNote';
import Button from '@/components/ui/Button';
import { getUniversitySummaries } from '@/lib/data';
import { filterOptions, filterUniversities, parseFilters } from '@/lib/filters';
import { TIER_LABELS } from '@/lib/labels';
import { MIN_REVIEWS_THRESHOLD } from '@/lib/ranking';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Rankings · UniVox PK' };

const PAGE_SIZE = 25;

export default async function RankingsPage(props: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const searchParams = await props.searchParams;
  const all = await getUniversitySummaries();
  const filters = parseFilters(searchParams);
  const results = filterUniversities(all, filters);
  // A rank is a place among all scored universities, so filtering does not renumber it.
  const order = all.filter((u) => u.score !== null).sort((a, b) => b.score! - a.score!);
  const ranks = new Map(order.map((u) => [u.id, order.findIndex((o) => o.score === u.score) + 1]));
  const shown = Number(searchParams.show) > 0 ? Number(searchParams.show) : PAGE_SIZE;
  const linkWith = (name: string, value: string) => {
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(searchParams)) if (typeof value === 'string') query.set(key, value);
    query.set(name, value);
    return `/rankings?${query}`;
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-5">
      <h1 className="font-display text-3xl font-extrabold">Rankings</h1>
      <p className="mb-4 mt-1 text-sm text-text-muted">
        A university gets a rank once {MIN_REVIEWS_THRESHOLD} verified students have reviewed it.{' '}
        <Link href="/rankings/method" className="font-bold text-primary">How scores work</Link>
      </p>

      <nav aria-label="Sort by" className="scroll-row mb-3">
        {([['score', 'Score'], ['fee', 'Lowest fee'], ['reviews', 'Most reviews'], ['name', 'A to Z']] as const).map(([sort, label]) => (
          <Link key={sort} href={linkWith('sort', sort)} aria-current={filters.sort === sort ? 'true' : undefined} className={filters.sort === sort ? 'pill border-text bg-text text-background hover:border-text' : 'pill'}>
            {label}
          </Link>
        ))}
      </nav>
      <FilterForm
        action="/rankings"
        filters={filters}
        {...filterOptions(all)}
      />

      <ol className="card divide-y divide-border overflow-hidden">
        {results.slice(0, shown).map((u) => (
          <li key={u.id}>
            <Link href={`/universities/${u.slug}`} className="flex items-center gap-3 p-3 hover:bg-surface-muted">
              {/* No column of dashes while nobody has a rank yet. */}
              {ranks.size > 0 && <span className="w-8 shrink-0 text-center font-display text-lg font-extrabold">{ranks.get(u.id) ?? '–'}</span>}
              <Avatar name={u.name} slug={u.slug} />
              <span className="min-w-0 flex-1">
                <span className="line-clamp-2 font-bold leading-tight">{u.name}</span>
                <span className="block text-sm text-text-muted">{u.feeRange.replace(' / year', ' a year')}</span>
                <span className="block text-xs text-text-muted">
                  {u.city} · {u.reviewCount} {u.reviewCount === 1 ? 'review' : 'reviews'}
                  {u.tier ? ` · ${TIER_LABELS[u.tier]}` : ''}
                </span>
                {u.breakdown && (
                  <span className="block text-xs text-text-muted">
                    Cost {u.breakdown.cost} · Reviews {u.breakdown.reviews} · Scholarships {u.breakdown.scholarships} · Facilities {u.breakdown.infrastructure}
                  </span>
                )}
              </span>
              {u.score !== null && <span className="rounded-full bg-accent px-3 py-1 font-display font-extrabold text-on-accent">{u.score}</span>}
            </Link>
          </li>
        ))}
      </ol>
      {results.length > shown && (
        <div className="mt-6 flex flex-col items-center gap-2">
          <p className="text-sm text-text-muted">Showing {shown} of {results.length}</p>
          <Button variant="secondary" size="large" href={linkWith('show', String(shown + PAGE_SIZE))}>Show more</Button>
        </div>
      )}
      {!results.length && <p className="py-12 text-center text-text-muted">No university matches these filters.</p>}
      <UncheckedNote className="mt-4" />
    </div>
  );
}
