import { Star } from 'lucide-react';
import Badge from '@/components/ui/Badge';
import ReviewActions from '@/components/ReviewActions';
import type { PublicReview } from '@/lib/data';
import { shortName } from '@/lib/labels';
import { cn } from '@/lib/utils';

export default function ReviewCard({ review, showUniversity = false, className }: { review: PublicReview; showUniversity?: boolean; className?: string }) {
  return (
    <article id={`review-${review.id}`} className={cn('card flex flex-col gap-3 p-4', className)}>
      <header className="flex items-center gap-3">
        <span aria-hidden className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-primary-soft font-display text-lg font-extrabold uppercase text-primary">
          {review.pseudonym.charAt(0)}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-sm font-bold">{review.pseudonym}</h3>
          <p className="text-xs text-text-muted">
            {[showUniversity ? shortName(review.university) : null, review.program, review.academicYear].filter(Boolean).join(' · ')}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1" role="img" aria-label={`${review.rating} out of 5 stars`}>
          <Star className="h-4 w-4 fill-star text-star" aria-hidden />
          <span className="font-bold">{review.rating}/5</span>
        </div>
      </header>
      <p className="whitespace-pre-line break-words leading-relaxed">{review.text}</p>
      <div className="flex flex-wrap gap-1.5">
        <Badge type="verified" />
        {review.hasEvidence && <Badge type="evidence" />}
        {review.isConfirmed && <Badge type="confirmed" />}
      </div>
      <ReviewActions reviewId={review.id} confirmations={review.confirmations} />
    </article>
  );
}
