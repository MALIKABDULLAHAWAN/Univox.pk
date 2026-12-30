import type { PublicReview } from '@/lib/data';
import { average, MIN_REVIEWS_THRESHOLD } from '@/lib/ranking';

const CRITERIA = [
  ['curriculum', 'Curriculum'],
  ['facilities', 'Labs and facilities'],
  ['teaching', 'Teaching'],
  ['affordability', 'Affordability'],
] as const;

/** Averages are held back until there are enough reviews to mean something. */
export default function Criteria({ reviews }: { reviews: PublicReview[] }) {
  if (new Set(reviews.map((r) => r.pseudonym)).size < MIN_REVIEWS_THRESHOLD) {
    return <p className="text-sm text-text-muted">Ratings appear once {MIN_REVIEWS_THRESHOLD} students have reviewed.</p>;
  }
  return (
    <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {CRITERIA.map(([key, label]) => {
        const values = reviews.flatMap((r) => r[key] ?? []);
        return (
          <div key={key} className="p-4 bg-surface-muted rounded-md text-center">
            <dt className="text-xs text-text-muted">{label}</dt>
            <dd className="text-2xl font-semibold text-primary">{values.length ? average(values).toFixed(1) : 'n/a'}</dd>
          </div>
        );
      })}
    </dl>
  );
}
