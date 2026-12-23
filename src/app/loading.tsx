import Skeleton from '@/components/ui/Skeleton';

export default function Loading() {
  return (
    <div className="mx-auto max-w-2xl space-y-4 px-4 py-5" aria-busy="true" aria-label="Loading">
      <Skeleton width="40%" height="2rem" />
      {[0, 1, 2].map((i) => <Skeleton key={i} type="card" className="rounded-3xl" />)}
    </div>
  );
}
