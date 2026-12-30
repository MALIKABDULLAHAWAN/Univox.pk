import Link from 'next/link';
import SaveButton from '@/components/SaveButton';
import type { UniversitySummary } from '@/lib/data';

/** One university in a list: who, the price, then what you can do. */
export default function UniversityCard({ university: u, saved = false, signedIn = false }: { university: UniversitySummary; saved?: boolean; signedIn?: boolean }) {
  const href = `/universities/${u.slug}`;
  const action = 'inline-flex min-h-11 items-center text-sm font-semibold text-primary underline-offset-4 hover:underline';
  const fee = u.feeRange.replace(' / year', '');
  return (
    <article className="flex min-w-0 flex-col border-b border-border py-3">
      <h3 className="font-semibold leading-snug">
        <Link href={href} prefetch={false} className="hover:underline">{u.name}</Link>
      </h3>
      <p className="text-sm text-text-muted">{u.city}{u.campusCities.length ? ` +${u.campusCities.length} more` : ''}{u.sector ? ` · ${u.sector}` : ''}</p>
      <p className="mt-1 text-sm">
        {u.minFee === null ? fee : <><span className="font-semibold">{fee}</span> a year{u.feesChecked ? '' : ', not checked yet'}</>}
        {u.score === null ? '' : ` · Score ${u.score}/100`}
      </p>
      {u.scholarshipTag && <p className="text-sm text-text-muted">{u.scholarshipTag}</p>}
      <div className="mt-auto flex flex-wrap items-center gap-x-5">
        <Link href={`${href}?tab=reviews`} prefetch={false} className={action}>
          {u.reviewCount} {u.reviewCount === 1 ? 'review' : 'reviews'}
        </Link>
        <Link href={`/compare?u=${u.slug}`} prefetch={false} className={action}>Compare</Link>
        <Link href={`/review/new?university=${u.slug}`} prefetch={false} className={action}>Write a review</Link>
        <SaveButton universityId={u.id} slug={u.slug} initialSaved={saved} signedIn={signedIn} compact />
      </div>
    </article>
  );
}
