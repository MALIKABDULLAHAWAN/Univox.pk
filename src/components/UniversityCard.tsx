import Link from 'next/link';
import ScoreRing from '@/components/ui/ScoreRing';
import TierBadge from '@/components/TierBadge';
import type { UniversitySummary } from '@/lib/data';

export default function UniversityCard({ university: u }: { university: UniversitySummary }) {
  return (
    <div className="bg-surface border border-border rounded-[24px] p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
      <div>
        <div className="flex justify-between items-start gap-3">
          <div>
            <h3 className="text-xl font-serif font-medium mb-1">
              <Link href={`/universities/${u.slug}`} className="hover:text-primary">{u.name}</Link>
            </h3>
            <p className="text-text-muted text-sm">{u.city}</p>
          </div>
          <TierBadge tier={u.tier} />
        </div>
        <div className="flex items-center gap-4 my-6">
          <ScoreRing score={u.score ?? undefined} reviewCount={u.reviewCount} />
          <div>
            <div className="text-sm font-medium text-text">{u.feeRange}</div>
            <div className="text-xs text-text-muted">{u.reviewCount} verified {u.reviewCount === 1 ? 'review' : 'reviews'}</div>
          </div>
        </div>
      </div>
      <div className="pt-4 border-t border-border flex justify-between items-center gap-3 text-xs text-text-muted">
        <span>{u.scholarshipTag ?? 'No scholarship listed'}</span>
        <Link href={`/compare?u=${u.slug}`} className="text-primary font-medium whitespace-nowrap min-h-11 inline-flex items-center">
          Compare
        </Link>
      </div>
    </div>
  );
}
