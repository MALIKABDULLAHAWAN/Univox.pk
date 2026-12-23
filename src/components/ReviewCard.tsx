import { Star } from 'lucide-react';
import Badge from '@/components/ui/Badge';
import ReviewActions from '@/components/ReviewActions';
import type { PublicReview } from '@/lib/data';
import { cn } from '@/lib/utils';

export default function ReviewCard({ review, showUniversity = false, className }: { review: PublicReview; showUniversity?: boolean; className?: string }) {
  return (
    <article className={cn('bg-surface border border-border rounded-[24px] p-6 shadow-sm flex flex-col gap-4', className)}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-medium text-sm text-text">{review.pseudonym}</h3>
          <p className="text-xs text-text-muted">
            {[showUniversity ? review.university : null, review.program, review.academicYear].filter(Boolean).join(' · ')}
          </p>
          <div className="flex gap-1.5 mt-1 flex-wrap">
            <Badge type="verified" />
            {review.hasEvidence && <Badge type="evidence" />}
            {review.isConfirmed && <Badge type="confirmed" />}
          </div>
        </div>
        <div className="flex items-center gap-1" aria-label={`${review.rating} out of 5 stars`}>
          <Star className="w-4 h-4 fill-accent text-accent" />
          <span className="font-bold text-sm text-text">{review.rating}/5</span>
        </div>
      </div>
      <p className="text-sm text-text leading-relaxed whitespace-pre-line break-words">{review.text}</p>
      <ReviewActions reviewId={review.id} confirmations={review.confirmations} />
    </article>
  );
}
