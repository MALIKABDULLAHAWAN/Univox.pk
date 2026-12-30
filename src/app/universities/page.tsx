import type { Metadata } from 'next';
import Link from 'next/link';
import UniversityCard from '@/components/UniversityCard';
import FilterForm from '@/components/FilterForm';
import SearchBox from '@/components/SearchBox';
import UncheckedNote from '@/components/UncheckedNote';
import Button from '@/components/ui/Button';
import { shortName } from '@/lib/labels';
import { getUniversitySummaries } from '@/lib/data';
import { filterOptions, filterUniversities, parseFilters } from '@/lib/filters';
import { getSaved } from '@/lib/saved';
import { searchStudy } from '@/lib/study-search';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Universities · UniVox PK' };

const PAGE_SIZE = 12;

export default async function BrowseUniversitiesPage(props: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const searchParams = await props.searchParams;
  const all = await getUniversitySummaries();
  const filters = parseFilters(searchParams);
  const results = filterUniversities(all, filters);
  const [saved, study] = await Promise.all([getSaved(), searchStudy(filters.q, 6)]);
  const studyRows = [
    ...study.programs.map((p) => ({ href: p.href, title: p.name, detail: shortName(p.university) })),
    ...study.courses.map((c) => ({ href: c.href, title: c.title, detail: `Semester ${c.semester} of ${c.program} · ${shortName(c.university)}` })),
  ];
  const shown = Number(searchParams.show) > 0 ? Number(searchParams.show) : PAGE_SIZE;

  const more = new URLSearchParams();
  for (const [key, value] of Object.entries(searchParams)) if (typeof value === 'string') more.set(key, value);
  more.set('show', String(shown + PAGE_SIZE));

  return (
    <div className="max-w-[1080px] mx-auto px-4 py-5">
      <h1 className="text-3xl font-display font-extrabold">Universities</h1>
      <p className="text-text-muted text-sm mt-1 mb-4" role="status">
        Showing {Math.min(shown, results.length)} of {results.length}
      </p>
      <div className="mb-3">
        <SearchBox key={filters.q} action="/universities" label="Search universities and courses" placeholder="Name, city or course" defaultValue={filters.q} />
      </div>
      <FilterForm
        action="/universities"
        filters={filters}
        {...filterOptions(all)}
      />
      {studyRows.length > 0 && (
        <section className="card mb-4 p-4">
          <h2 className="font-display text-lg font-extrabold">Programs and courses</h2>
          <ul className="divide-y divide-border">
            {studyRows.map((r) => (
              <li key={`${r.href}-${r.title}`}>
                <Link href={r.href} prefetch={false} className="flex min-h-12 flex-col justify-center py-2.5 hover:text-primary">
                  <span className="font-semibold leading-snug">{r.title}</span>
                  <span className="text-xs text-text-muted">{r.detail}</span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-1 text-xs text-text-muted">Only universities whose study plans are added so far.</p>
        </section>
      )}
      {results.length > 0 && <UncheckedNote className="mb-4" />}
      {results.length ? (
        <div className="mx-auto grid max-w-xl gap-4 md:max-w-none md:grid-cols-2 lg:grid-cols-3">
          {results.slice(0, shown).map((u) => <UniversityCard key={u.id} university={u} saved={saved.slugs.has(u.slug)} signedIn={saved.signedIn} />)}
        </div>
      ) : (
        <div className="text-center py-10 space-y-4">
          <p className="text-text-muted">{studyRows.length ? 'No university has that in its name or city.' : filters.q ? `Nothing matches “${filters.q}” with these filters.` : 'No university matches these filters.'}</p>
          <Button variant="secondary" href="/universities">See all universities</Button>
        </div>
      )}
      {results.length > shown && (
        <div className="flex justify-center mt-8">
          <Button variant="secondary" size="large" href={`/universities?${more}`}>Show more</Button>
        </div>
      )}
    </div>
  );
}
