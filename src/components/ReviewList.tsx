import ReviewCard from '@/components/ReviewCard';
import type { PublicReview } from '@/lib/data';

export default function ReviewList({ reviews, showUniversity }: { reviews: PublicReview[]; showUniversity?: boolean }) {
  if (!reviews.length) {
    return <p className="text-sm text-text-muted p-6 bg-surface border border-border rounded-[24px]">No published reviews yet.</p>;
  }
  return (
    <div className="space-y-4">
      {reviews.map((review) => (
        <ReviewCard key={review.id} review={review} showUniversity={showUniversity} />
      ))}
    </div>
  );
}
