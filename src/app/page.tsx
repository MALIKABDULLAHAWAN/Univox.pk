import Link from 'next/link';
import Avatar from '@/components/Avatar';
import ReviewList from '@/components/ReviewList';
import SearchBox from '@/components/SearchBox';
import UncheckedNote from '@/components/UncheckedNote';
import UniversityCard from '@/components/UniversityCard';
import Button from '@/components/ui/Button';
import { getPublishedReviews, getUniversitySummaries } from '@/lib/data';
import { filterUniversities, parseFilters } from '@/lib/filters';
import { shortName, TIER_LABELS } from '@/lib/labels';
import { getSaved } from '@/lib/saved';

export const dynamic = 'force-dynamic';

const FEATURED = 12;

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
    <div className="mx-auto max-w-[1080px] space-y-5 px-4 py-4">
      <h1 className="sr-only">UniVox: university fees and student reviews in Pakistan</h1>

      <SearchBox action="/universities" label="Search" placeholder="Search a uni, city or course" />

      <nav aria-label="Universities" className="scroll-row gap-3">
        {feed.slice(0, 20).map((u) => (
          <Link key={u.id} href={`/universities/${u.slug}`} prefetch={false} className="flex w-[72px] shrink-0 flex-col items-center gap-1.5">
            <Avatar name={u.name} slug={u.slug} size="md" />
            <span className="line-clamp-2 w-full break-words text-center text-xs font-semibold leading-tight">{shortName(u.name)}</span>
          </Link>
        ))}
      </nav>

      <div className="space-y-2">
        <h2 className="text-sm font-bold text-text-muted">By province</h2>
        <nav aria-label="Province" className="scroll-row">
          {provinces.map((province) => (
            <Link key={province} href={`/universities?province=${encodeURIComponent(province)}`} prefetch={false} className="pill">{province}</Link>
          ))}
        </nav>
      </div>

      <div className="space-y-2">
        <h2 className="text-sm font-bold text-text-muted">By yearly fee or program</h2>
        <nav aria-label="Yearly fee or program" className="scroll-row">
          {(Object.keys(TIER_LABELS) as (keyof typeof TIER_LABELS)[]).map((tier) => (
            <Link key={tier} href={`/universities?tier=${tier}`} prefetch={false} className="pill">{TIER_LABELS[tier]}</Link>
          ))}
          {programs.map(([name]) => (
            <Link key={name} href={`/universities?program=${encodeURIComponent(name)}`} prefetch={false} className="pill">{name}</Link>
          ))}
        </nav>
      </div>

      <UncheckedNote />

      {reviews.length > 0 ? (
        <section className="mx-auto max-w-2xl space-y-3">
          <h2 className="font-display text-xl font-extrabold">Latest from students</h2>
          <ReviewList reviews={reviews} showUniversity />
        </section>
      ) : (
        <section className="flex flex-col gap-4 rounded-3xl bg-primary p-5 text-on-primary sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-2xl font-extrabold leading-tight">No reviews yet. Yours could be first.</h2>
            <p className="mt-1 text-sm">Study at one of these? Verify your enrolment, then say what it&apos;s like.</p>
          </div>
          <Link href="/review/new" className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-full bg-accent px-6 font-bold text-on-accent">
            Write a review
          </Link>
        </section>
      )}

      <section className="space-y-3">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="font-display text-xl font-extrabold">{all.length} universities</h2>
          <Link href="/universities" className="inline-flex min-h-11 items-center text-sm font-bold text-primary">Filter and sort</Link>
        </div>
        <div className="mx-auto grid max-w-xl gap-4 md:max-w-none md:grid-cols-2 lg:grid-cols-3">
          {feed.slice(0, FEATURED).map((u) => (
            <UniversityCard key={u.id} university={u} saved={saved.slugs.has(u.slug)} signedIn={saved.signedIn} />
          ))}
        </div>
        {all.length > FEATURED && (
          <div className="flex justify-center pt-3">
            <Button variant="secondary" size="large" href="/universities">See all {all.length} universities</Button>
          </div>
        )}
      </section>

      <section className="card space-y-2 p-5 text-sm">
        <h2 className="font-display text-lg font-extrabold">Who can review</h2>
        <p>Only students who prove they study there, with a university email or a student card. Their reviews show straight away. Insults and names are turned back, and serious accusations are held for a check.</p>
        <Link href="/static/how-verification-works" className="inline-flex min-h-11 items-center font-bold text-primary">How reviews are checked</Link>
      </section>
    </div>
  );
}
