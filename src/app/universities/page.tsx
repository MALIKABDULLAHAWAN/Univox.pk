import type { Metadata } from 'next';
import UniversityCard from '@/components/UniversityCard';
import FilterForm from '@/components/FilterForm';
import Button from '@/components/ui/Button';
import { getUniversitySummaries } from '@/lib/data';
import { filterUniversities, parseFilters } from '@/lib/filters';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Universities · UniVox PK' };

const PAGE_SIZE = 12;

export default async function BrowseUniversitiesPage(props: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const searchParams = await props.searchParams;
  const all = await getUniversitySummaries();
  const filters = parseFilters(searchParams);
  const results = filterUniversities(all, filters);
  const shown = Number(searchParams.show) > 0 ? Number(searchParams.show) : PAGE_SIZE;

  const more = new URLSearchParams();
  for (const [key, value] of Object.entries(searchParams)) if (typeof value === 'string') more.set(key, value);
  more.set('show', String(shown + PAGE_SIZE));

  return (
    <div className="max-w-[1280px] mx-auto px-4 lg:px-8 py-8">
      <h1 className="text-3xl font-serif font-bold">Universities in Pakistan</h1>
      <p className="text-text-muted text-sm mt-1 mb-6" role="status">
        Showing {Math.min(shown, results.length)} of {results.length}
      </p>
      <FilterForm
        action="/universities"
        filters={filters}
        cities={[...new Set(all.map((u) => u.city))].sort()}
        programs={[...new Set(all.flatMap((u) => u.programs))].sort()}
      />
      {results.length ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {results.slice(0, shown).map((u) => <UniversityCard key={u.id} university={u} />)}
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
