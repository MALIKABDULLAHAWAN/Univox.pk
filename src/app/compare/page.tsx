import type { Metadata } from 'next';
import Link from 'next/link';
import Button from '@/components/ui/Button';
import Avatar from '@/components/Avatar';
import TierBadge from '@/components/TierBadge';
import UncheckedNote from '@/components/UncheckedNote';
import { getUniversitySummaries, type UniversitySummary } from '@/lib/data';
import { citiesOf } from '@/lib/filters';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Compare · UniVox PK' };

export default async function ComparePage(props: { searchParams: Promise<{ u?: string | string[] }> }) {
  const searchParams = await props.searchParams;
  const all = await getUniversitySummaries();
  const slugs = [...new Set([searchParams.u ?? []].flat().filter(Boolean))];
  const chosen = slugs.flatMap((slug) => all.find((u) => u.slug === slug) ?? []).slice(0, 3);
  const bestScore = Math.max(...chosen.map((u) => u.score ?? -1));
  const lowestFee = Math.min(...chosen.map((u) => u.minFee ?? Infinity));

  const rows: [string, (u: UniversitySummary) => React.ReactNode][] = [
    ['Score', (u) => (
      <>
        {u.score === null ? <span className="text-text-muted">No score yet</span> : <span className="font-display text-xl font-extrabold">{u.score}</span>}
        {chosen.length > 1 && u.score !== null && u.score === bestScore && <span className="block text-xs font-bold text-primary">Highest</span>}
      </>
    )],
    ['Yearly fee', (u) => (
      <>
        {u.feeRange}
        {chosen.length > 1 && u.minFee === lowestFee && <span className="block text-xs font-bold text-primary">Lowest</span>}
      </>
    )],
    ['Price', (u) => <TierBadge tier={u.tier} />],
    ['Verified reviews', (u) => u.reviewCount],
    ['Scholarships', (u) => u.scholarshipTag ?? 'None listed'],
    ['Type', (u) => u.sector ?? 'Not listed'],
    ['City', (u) => citiesOf(u).join(', ')],
  ];

  return (
    <div className="max-w-[1080px] mx-auto px-4 py-5">
      <h1 className="text-3xl font-display font-bold">Compare Universities</h1>
      <p className="text-sm text-text-muted mb-4">Pick up to 3.</p>
      <UncheckedNote className="mb-4" />

      <form action="/compare" method="get" className="card mb-6 p-4">
        <div className="mb-4 grid grid-cols-1 gap-3 lg:grid-cols-3">
          {['First', 'Second', 'Third'].map((place, i) => (
            <label key={`${place}-${chosen[i]?.slug}`} className="min-w-0 text-sm font-semibold">
              {place} university
              <select name="u" defaultValue={chosen[i]?.slug ?? ''} className="field">
                <option value="">Choose one</option>
                {all.map((u) => <option key={u.id} value={u.slug}>{u.name}</option>)}
              </select>
            </label>
          ))}
        </div>
        <Button type="submit">Compare selected</Button>
      </form>

      {slugs.length > 3 && <p role="status" className="text-sm mb-4">Only the first 3 are shown.</p>}

      {chosen.length > 0 && (
        <div className="card overflow-x-auto p-4">
          <table className="w-full text-sm text-center">
            <thead>
              <tr>
                <th scope="col" className="text-left">Aspect</th>
                {chosen.map((u) => (
                  <th key={u.id} scope="col" className="p-2 align-bottom">
                    <Link href={`/universities/${u.slug}`} className="flex flex-col items-center gap-2 text-xs">
                      <Avatar name={u.name} slug={u.slug} />
                      {u.name}
                    </Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(([label, value]) => (
                <tr key={label} className="border-t border-border">
                  <th scope="row" className="text-left py-3 font-medium text-text-muted">{label}</th>
                  {chosen.map((u) => <td key={u.id} className="p-2">{value(u)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
