import { cn } from '@/lib/utils';
import Skeleton from '@/components/ui/Skeleton';

type UniversityCardProps = {
  name: string;
  city: string;
  tier: 'Budget-friendly' | 'Mid-range' | 'Premium';
  score: number;
  feeRange: string;
  reviewCount: number;
  scholarshipTag?: string;
  className?: string;
  loading?: boolean;
};

const tierColors = {
  'Budget-friendly': 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300',
  'Mid-range': 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
  'Premium': 'bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-300',
};

export default function UniversityCard({
  name,
  city,
  tier,
  score,
  feeRange,
  reviewCount,
  scholarshipTag,
  className,
  loading = false,
}: UniversityCardProps) {
  if (loading) {
    return (
      <div className={cn('bg-surface border border-border rounded-[24px] p-6 shadow-sm flex flex-col justify-between', className)}>
        <div>
          <div className="flex justify-between items-start mb-4">
            <div>
              <Skeleton type="avatar" className="w-10 h-10" />
              <div className="ml-3 space-y-1">
                <Skeleton type="text" width="70%" />
                <Skeleton type="text" width="50%" />
              </div>
            </div>
            <Skeleton type="button" width="80px" height="36px" className="text-xs" />
          </div>
          <div className="flex items-center gap-4 my-6">
            <Skeleton type="avatar" className="w-16 h-16 border-4 border-accent" />
            <div>
              <Skeleton type="text" width="60%" />
              <Skeleton type="text" width="40%" className="text-xs" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={cn('bg-surface border border-border rounded-[24px] p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between', className)}>
      <div>
        <div className="flex justify-between items-start mb-4">
          <div>
            <div className="w-10 h-10 rounded-full bg-primary-soft text-primary font-bold flex items-center justify-center text-sm">
              {name.substring(0, 2).toUpperCase()}
            </div>
            <div>
              <h3 className="text-xl font-serif font-medium mb-1">{name}</h3>
              <p className="text-text-muted text-sm">{city}</p>
            </div>
          </div>
          <span className={cn('text-xs px-3 py-1 rounded-full font-medium', tierColors[tier])}>
            {tier}
          </span>
        </div>
        
        <div className="flex items-center gap-4 my-6">
          <div className="w-16 h-16 rounded-full border-4 border-accent flex items-center justify-center font-bold text-lg">
            {score}
          </div>
          <div>
            <div className="text-sm font-medium text-text">{feeRange}</div>
            <div className="text-xs text-text-muted">{reviewCount} verified reviews</div>
          </div>
        </div>
      </div>

      {scholarshipTag && (
        <div className="mt-4 pt-4 border-t border-border flex justify-between items-center text-xs text-text-muted">
          <span>{scholarshipTag}</span>
        </div>
      )}
    </div>
  );
}
