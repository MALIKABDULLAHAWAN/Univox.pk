import Link from 'next/link';
import { SlidersHorizontal } from 'lucide-react';
import Button from '@/components/ui/Button';
import type { filterOptions, Filters } from '@/lib/filters';
import { TIER_LABELS } from '@/lib/labels';

/** A plain GET form: works without JavaScript and keeps the filters in the URL. */
export default function FilterForm({ action, filters, cities, provinces, programs }: { action: string; filters: Filters } & ReturnType<typeof filterOptions>) {
  const active = [filters.q, filters.city, filters.province, filters.sector, filters.program, filters.tier, filters.budget].filter(Boolean).length + (filters.sort === 'score' ? 0 : 1);
  return (
    <details className="card mb-4">
      <summary className="flex min-h-14 cursor-pointer list-none items-center gap-2 px-4 font-bold">
        <SlidersHorizontal className="h-5 w-5" aria-hidden />
        Filter and sort
        {active > 0 && <span className="rounded-full bg-accent px-2 text-sm text-on-accent">{active} on</span>}
      </summary>
      <form action={action} method="get" className="grid grid-cols-1 gap-3 border-t border-border p-4 sm:grid-cols-2 lg:grid-cols-3">
        <label className="text-sm font-semibold">
          Search
          <input name="q" defaultValue={filters.q} placeholder="Name, city, program" className="field" />
        </label>
        <label className="text-sm font-semibold">
          City
          <select name="city" defaultValue={filters.city} className="field">
            <option value="">All cities</option>
            {cities.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </label>
        <label className="text-sm font-semibold">
          Province or region
          <select name="province" defaultValue={filters.province} className="field">
            <option value="">All of Pakistan</option>
            {provinces.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
        </label>
        <label className="text-sm font-semibold">
          Public or private
          <select name="sector" defaultValue={filters.sector} className="field">
            <option value="">Both</option>
            <option value="Public">Public</option>
            <option value="Private">Private</option>
          </select>
        </label>
        <label className="text-sm font-semibold">
          Program
          <select name="program" defaultValue={filters.program} className="field">
            <option value="">All programs</option>
            {programs.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
        </label>
        <label className="text-sm font-semibold">
          Yearly fee
          <select name="tier" defaultValue={filters.tier} className="field">
            <option value="">Any fee</option>
            {Object.entries(TIER_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        <label className="text-sm font-semibold">
          Most you can pay a year (PKR)
          <input name="budget" type="number" min={0} step={5000} defaultValue={filters.budget ?? ''} inputMode="numeric" className="field" />
        </label>
        <label className="text-sm font-semibold">
          Sort by
          <select name="sort" defaultValue={filters.sort} className="field">
            <option value="score">Score</option>
            <option value="fee">Fee, low to high</option>
            <option value="reviews">Most reviews</option>
            <option value="name">Name</option>
          </select>
        </label>
        <div className="flex items-center gap-4 sm:col-span-2 lg:col-span-3">
          <Button type="submit">Show results</Button>
          <Link href={action} prefetch={false} className="inline-flex min-h-11 items-center text-sm font-bold text-primary">Clear all</Link>
        </div>
      </form>
    </details>
  );
}
