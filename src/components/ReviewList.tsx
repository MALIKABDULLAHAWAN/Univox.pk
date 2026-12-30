import Link from 'next/link';
import ReviewCard from '@/components/ReviewCard';
import type { PublicReview } from '@/lib/data';

export default function ReviewList({ reviews, showUniversity, writeHref = '/review/new', ask }: { reviews: PublicReview[]; showUniversity?: boolean; /** Null when this reader may not write here. */ writeHref?: string | null; /** Shown under an empty list. */ ask?: React.ReactNode }) {
  if (!reviews.length) {
    return (
      <div className="space-y-2 border-t border-border pt-3">
        <p className="text-sm">No reviews yet.{writeHref ? ' If you study here, you can write one. It appears as soon as you send it.' : ''}</p>
        <div className="flex flex-wrap items-center gap-3">
          {writeHref && (
            <Link href={writeHref} prefetch={false} className="inline-flex min-h-11 items-center rounded-md bg-accent px-4 text-sm font-semibold text-on-accent">
              Write a review
            </Link>
          )}
          {ask}
        </div>
      </div>
    );
  }
  return (
    <div className="space-y-3">
      {reviews.map((review) => (
        <ReviewCard key={review.id} review={review} showUniversity={showUniversity} />
      ))}
    </div>
  );
}
