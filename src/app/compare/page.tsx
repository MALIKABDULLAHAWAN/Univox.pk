import type { Metadata } from 'next';
import Link from 'next/link';
import Button from '@/components/ui/Button';
import ScoreRing from '@/components/ui/ScoreRing';
import TierBadge from '@/components/TierBadge';
import { getUniversitySummaries, type UniversitySummary } from '@/lib/data';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Compare · UniVox PK' };

export default async function ComparePage(props: { searchParams: Promise<{ u?: string | string[] }> }) {
  const searchParams = await props.searchParams;
  const all = await getUniversitySummaries();
  const slugs = [searchParams.u ?? []].flat();
  const chosen = slugs.flatMap((slug) => all.find((u) => u.slug === slug) ?? []).slice(0, 3);
  const bestScore = Math.max(...chosen.map((u) => u.score ?? -1));
  const lowestFee = Math.min(...chosen.map((u) => u.minFee ?? Infinity));

  const rows: [string, (u: UniversitySummary) => React.ReactNode][] = [
    ['Score', (u) => (
      <div className="flex flex-col items-center gap-1">
        <ScoreRing score={u.score ?? undefined} reviewCount={u.reviewCount} size="sm" />
        {chosen.length > 1 && u.score === bestScore && <span className="text-xs font-bold text-primary">Highest</span>}
      </div>
    )],
    ['Yearly fee', (u) => (
      <>
        {u.feeRange}
        {chosen.length > 1 && u.minFee === lowestFee && <span className="block text-xs font-bold text-primary">Lowest</span>}
      </>
    )],
    ['Budget tier', (u) => <TierBadge tier={u.tier} />],
    ['Verified reviews', (u) => u.reviewCount],
    ['Scholarships', (u) => u.scholarshipTag ?? 'None listed'],
    ['City', (u) => u.city],
  ];

  return (
    <div className="max-w-[1280px] mx-auto px-4 lg:px-8 py-8">
      <h1 className="text-3xl font-serif font-bold">Compare Universities</h1>
      <p className="text-sm text-text-muted mb-6">Pick up to 3.</p>

      <form action="/compare" method="get" className="mb-8 p-5 bg-surface border border-border rounded-[24px]">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 mb-4">
          {all.map((u) => (
            <label key={u.id} className="flex items-center gap-2 min-h-11 text-sm">
              <input type="checkbox" name="u" value={u.slug} defaultChecked={chosen.includes(u)} className="w-5 h-5 accent-primary" />
              {u.name}
            </label>
          ))}
        </div>
        <Button type="submit">Compare selected</Button>
      </form>

      {slugs.length > 3 && <p role="status" className="text-sm mb-4">Only the first 3 are shown.</p>}

      {chosen.length > 0 && (
        <div className="overflow-x-auto bg-surface border border-border rounded-[24px] p-4">
          <table className="w-full text-sm text-center">
            <thead>
              <tr>
                <th scope="col" className="text-left">Aspect</th>
                {chosen.map((u) => (
                  <th key={u.id} scope="col" className="p-2 align-bottom">
                    <Link href={`/universities/${u.slug}`} className="hover:text-primary">{u.name}</Link>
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
