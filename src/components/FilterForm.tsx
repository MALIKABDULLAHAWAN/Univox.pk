import Link from 'next/link';
import Button from '@/components/ui/Button';
import type { Filters } from '@/lib/filters';

const field = 'w-full h-11 px-3 rounded-[12px] bg-surface border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary';

/** A plain GET form: works without JavaScript and keeps the filters in the URL. */
export default function FilterForm({ action, filters, cities, programs }: { action: string; filters: Filters; cities: string[]; programs: string[] }) {
  return (
    <form action={action} method="get" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 p-5 bg-surface border border-border rounded-[24px] mb-6">
      <label className="text-xs font-medium text-text-muted">
        Search
        <input name="q" defaultValue={filters.q} placeholder="Name, city, program" className={field} />
      </label>
      <label className="text-xs font-medium text-text-muted">
        City
        <select name="city" defaultValue={filters.city} className={field}>
          <option value="">All cities</option>
          {cities.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </label>
      <label className="text-xs font-medium text-text-muted">
        Program
        <select name="program" defaultValue={filters.program} className={field}>
          <option value="">All programs</option>
          {programs.map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
      </label>
      <label className="text-xs font-medium text-text-muted">
        Budget tier
        <select name="tier" defaultValue={filters.tier} className={field}>
          <option value="">All tiers</option>
          <option>Budget-friendly</option>
          <option>Mid-range</option>
          <option>Premium</option>
        </select>
      </label>
      <label className="text-xs font-medium text-text-muted">
        Most you can pay a year (PKR)
        <input name="budget" type="number" min={0} step={5000} defaultValue={filters.budget ?? ''} inputMode="numeric" className={field} />
      </label>
      <label className="text-xs font-medium text-text-muted">
        Sort by
        <select name="sort" defaultValue={filters.sort} className={field}>
          <option value="score">Score</option>
          <option value="fee">Fee, low to high</option>
          <option value="reviews">Most reviews</option>
          <option value="name">Name</option>
        </select>
      </label>
      <div className="sm:col-span-2 lg:col-span-3 flex items-center gap-4">
        <Button type="submit">Apply filters</Button>
        <Link href={action} className="text-sm text-primary">Clear all</Link>
      </div>
    </form>
  );
}
