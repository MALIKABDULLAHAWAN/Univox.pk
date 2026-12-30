import Link from 'next/link';
import { GraduationCap, PenLine, Scale } from 'lucide-react';
import Avatar from '@/components/Avatar';
import SaveButton from '@/components/SaveButton';
import TierBadge from '@/components/TierBadge';
import type { UniversitySummary } from '@/lib/data';

/** One university as a post in a feed: who, the price, then what you can do. */
export default function UniversityCard({ university: u, saved = false, signedIn = false }: { university: UniversitySummary; saved?: boolean; signedIn?: boolean }) {
  const href = `/universities/${u.slug}`;
  const action = 'flex min-h-12 flex-1 items-center justify-center gap-1.5 text-sm font-semibold hover:bg-surface-muted';
  return (
    <article className="card flex min-w-0 flex-col overflow-hidden">
      <header className="flex items-center gap-3 p-4">
        <Avatar name={u.name} slug={u.slug} />
        <div className="min-w-0 flex-1">
          <h3 className="line-clamp-2 font-display text-base font-bold leading-tight">
            <Link href={href} prefetch={false}>{u.name}</Link>
          </h3>
          <p className="truncate text-sm text-text-muted">{u.city}{u.campusCities.length ? ` +${u.campusCities.length} more` : ''}{u.sector ? ` · ${u.sector}` : ''}</p>
        </div>
        <SaveButton universityId={u.id} slug={u.slug} initialSaved={saved} signedIn={signedIn} compact />
      </header>

      <Link href={href} prefetch={false} className="mx-3 block flex-1 rounded-2xl bg-surface-muted p-4">
        <p className="font-display text-2xl font-extrabold leading-tight tracking-tight">{u.feeRange.replace(' / year', '')}</p>
        <p className="text-sm text-text-muted">{u.minFee === null ? '' : u.feesChecked ? 'a year, from the university' : 'a year, not checked yet'}</p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <TierBadge tier={u.tier} />
          <span className="text-xs font-semibold text-text-muted">
            {u.score === null ? 'No score yet' : `Score ${u.score}/100`}
          </span>
        </div>
        {u.scholarshipTag && (
          <p className="mt-3 flex items-start gap-1.5 text-sm">
            <GraduationCap className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
            {u.scholarshipTag}
          </p>
        )}
      </Link>

      <footer className="mt-3 flex border-t border-border">
        <Link href={`${href}?tab=reviews`} prefetch={false} className={action}>
          {u.reviewCount} {u.reviewCount === 1 ? 'review' : 'reviews'}
        </Link>
        <Link href={`/compare?u=${u.slug}`} prefetch={false} className={action}>
          <Scale className="h-4 w-4" aria-hidden /> Compare
        </Link>
        <Link href={`/review/new?university=${u.slug}`} prefetch={false} className={action}>
          <PenLine className="h-4 w-4" aria-hidden /> Review
        </Link>
      </footer>
    </article>
  );
}
