import type { Metadata } from 'next';
import UniversityCard from '@/components/UniversityCard';
import FilterForm from '@/components/FilterForm';
import UncheckedNote from '@/components/UncheckedNote';
import Button from '@/components/ui/Button';
import { getUniversitySummaries } from '@/lib/data';
import { filterUniversities, parseFilters } from '@/lib/filters';
import { getSaved } from '@/lib/saved';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Universities · UniVox PK' };

const PAGE_SIZE = 12;

export default async function BrowseUniversitiesPage(props: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const searchParams = await props.searchParams;
  const all = await getUniversitySummaries();
  const filters = parseFilters(searchParams);
  const results = filterUniversities(all, filters);
  const saved = await getSaved();
  const shown = Number(searchParams.show) > 0 ? Number(searchParams.show) : PAGE_SIZE;

  const more = new URLSearchParams();
  for (const [key, value] of Object.entries(searchParams)) if (typeof value === 'string') more.set(key, value);
  more.set('show', String(shown + PAGE_SIZE));

  return (
    <div className="max-w-[1080px] mx-auto px-4 py-5">
      <h1 className="text-3xl font-display font-bold">Universities</h1>
      <p className="text-text-muted text-sm mt-1 mb-4" role="status">
        Showing {Math.min(shown, results.length)} of {results.length}
      </p>
      <FilterForm
        action="/universities"
        filters={filters}
        cities={[...new Set(all.map((u) => u.city))].sort()}
        programs={[...new Set(all.flatMap((u) => u.programs))].sort()}
      />
      <UncheckedNote className="mb-4" />
      {results.length ? (
        <div className="mx-auto grid max-w-xl gap-4 md:max-w-none md:grid-cols-2 lg:grid-cols-3">
          {results.slice(0, shown).map((u) => <UniversityCard key={u.id} university={u} saved={saved.ids.has(u.id)} signedIn={saved.signedIn} />)}
        </div>
      ) : (
        <div className="text-center py-16 space-y-4">
          <p className="text-text-muted">No university matches these filters.</p>
          <Button variant="secondary" href="/universities">Clear filters</Button>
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
