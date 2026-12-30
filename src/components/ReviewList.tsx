import Link from 'next/link';
import { PenLine } from 'lucide-react';
import ReviewCard from '@/components/ReviewCard';
import type { PublicReview } from '@/lib/data';

export default function ReviewList({ reviews, showUniversity, writeHref = '/review/new', ask }: { reviews: PublicReview[]; showUniversity?: boolean; /** Null when this reader may not write here. */ writeHref?: string | null; /** Shown under an empty list. */ ask?: React.ReactNode }) {
  if (!reviews.length) {
    return (
      <div className="card flex flex-col items-center gap-3 p-6 text-center">
        <p className="font-display text-lg font-extrabold">No published reviews yet</p>
        {writeHref && (
          <>
            <p className="text-sm text-text-muted">Study here? Yours would be the first, and it shows as soon as you send it.</p>
            <Link href={writeHref} prefetch={false} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-accent px-6 font-bold text-on-accent">
              <PenLine className="h-4 w-4" aria-hidden /> Write a review
            </Link>
          </>
        )}
        {ask}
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
