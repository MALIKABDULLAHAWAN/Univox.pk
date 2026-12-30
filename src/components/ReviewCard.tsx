import { Star } from 'lucide-react';
import Badge from '@/components/ui/Badge';
import ReviewActions from '@/components/ReviewActions';
import type { PublicReview } from '@/lib/data';
import { cn } from '@/lib/utils';

export default function ReviewCard({ review, showUniversity = false, className }: { review: PublicReview; showUniversity?: boolean; className?: string }) {
  return (
    <article id={`review-${review.id}`} className={cn('flex flex-col gap-2 border-t border-border pt-3', className)}>
      <header className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-sm font-semibold">{review.pseudonym}</h3>
          <p className="text-xs text-text-muted">
            {[showUniversity ? review.university : null, review.program, review.academicYear].filter(Boolean).join(' · ')}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1" role="img" aria-label={`${review.rating} out of 5 stars`}>
          <Star className="h-4 w-4 fill-star text-star" aria-hidden />
          <span className="font-semibold">{review.rating}/5</span>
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
