import Skeleton from '@/components/ui/Skeleton';

export default function Loading() {
  return (
    <div className="max-w-[1280px] mx-auto px-4 lg:px-8 py-8 space-y-4" aria-busy="true" aria-label="Loading">
      <Skeleton width="40%" height="2rem" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[0, 1, 2].map((i) => <Skeleton key={i} type="card" className="rounded-[24px]" />)}
      </div>
    </div>
  );
}
