import Link from 'next/link';
import ReviewList from '@/components/ReviewList';
import SearchBox from '@/components/SearchBox';
import UncheckedNote from '@/components/UncheckedNote';
import UniversityCard from '@/components/UniversityCard';
import { getPublishedReviews, getUniversitySummaries } from '@/lib/data';
import { filterUniversities, parseFilters } from '@/lib/filters';
import { TIER_LABELS } from '@/lib/labels';
import { getSaved } from '@/lib/saved';

export const dynamic = 'force-dynamic';

const FEATURED = 20;

export default async function Home() {
  const all = await getUniversitySummaries();
  const feed = filterUniversities(all, parseFilters({}));
  const reviews = await getPublishedReviews({}, { take: 3 });
  const saved = await getSaved();

  const programCounts = new Map<string, number>();
  for (const u of all) for (const p of new Set(u.programs)) programCounts.set(p, (programCounts.get(p) ?? 0) + 1);
  const provinces = [...new Set(all.map((u) => u.province))].sort();
  const programs = [...programCounts].sort((a, b) => b[1] - a[1]).slice(0, 6);

  return (
    <div className="mx-auto max-w-[1080px] space-y-6 px-4 py-5">
      <div className="space-y-3">
        <h1 className="text-2xl font-semibold">University fees and student reviews in Pakistan</h1>
        <SearchBox action="/universities" label="Search" placeholder="Search a university, city or course" />
      </div>

      <div className="space-y-1 text-sm">
        {([
          ['Province', provinces.map((p) => [p, `province=${encodeURIComponent(p)}`])],
          ['Yearly fee', (Object.keys(TIER_LABELS) as (keyof typeof TIER_LABELS)[]).map((t) => [TIER_LABELS[t], `tier=${t}`])],
          ['Program', programs.map(([name]) => [name, `program=${encodeURIComponent(name)}`])],
        ] as [string, string[][]][]).map(([label, links]) => (
          <nav key={label} aria-label={label} className="flex flex-wrap items-baseline gap-x-4">
            <span className="w-full text-text-muted sm:w-24">{label}</span>
            {links.map(([text, query]) => (
              <Link key={text} href={`/universities?${query}`} prefetch={false} className="inline-flex min-h-9 items-center text-primary underline-offset-4 hover:underline">{text}</Link>
            ))}
          </nav>
        ))}
      </div>

      <section>
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="text-lg font-semibold">{all.length} universities</h2>
          <Link href="/universities" className="inline-flex min-h-11 items-center text-sm font-semibold text-primary">Filter and sort</Link>
        </div>
        <UncheckedNote className="pb-2" />
        <div className="border-t border-border md:grid md:grid-cols-2 md:gap-x-10">
          {feed.slice(0, FEATURED).map((u) => (
            <UniversityCard key={u.id} university={u} saved={saved.slugs.has(u.slug)} signedIn={saved.signedIn} />
          ))}
        </div>
        {all.length > FEATURED && (
          <Link href="/universities" className="inline-flex min-h-11 items-center text-sm font-semibold text-primary">See all {all.length} universities</Link>
        )}
      </section>

      <section className="max-w-2xl space-y-3">
        <h2 className="text-lg font-semibold">Latest reviews</h2>
        {reviews.length > 0 ? (
          <ReviewList reviews={reviews} showUniversity />
        ) : (
          <p className="text-sm">
            None yet. If you study at one of these universities, you can{' '}
            <Link href="/review/new" className="font-semibold text-primary underline">write the first</Link>.
          </p>
        )}
      </section>

      <section className="max-w-2xl space-y-1 text-sm">
        <h2 className="text-lg font-semibold">Who can review</h2>
        <p>Students who show they study there, with a university email or a student card. Reviews appear straight away. Insults and names are turned back, and serious accusations are held for a check.</p>
        <Link href="/static/how-verification-works" className="inline-flex min-h-11 items-center font-semibold text-primary">How reviews are checked</Link>
      </section>
    </div>
  );
}
