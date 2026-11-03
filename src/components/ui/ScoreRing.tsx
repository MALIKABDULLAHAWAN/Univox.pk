import { cn } from '@/lib/utils';

type ScoreRingProps = {
  score?: number;
  reviewCount?: number;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
};

const sizes = {
  sm: 'w-12 h-12 text-sm',
  md: 'w-16 h-16 text-lg',
  lg: 'w-20 h-20 text-xl',
};

export default function ScoreRing({
  score,
  reviewCount = 0,
  size = 'md',
  className,
}: ScoreRingProps) {
  const isNotEnough = reviewCount < 5 || score === undefined;

  if (isNotEnough) {
    return (
      <div
        className={cn(
          'rounded-full border-2 border-dashed border-border flex items-center justify-center text-center p-1 text-[10px] leading-tight text-text-muted font-medium',
          sizes[size],
          className
        )}
      >
        Not enough reviews
      </div>
    );
  }

  return (
    <div
      className={cn(
        'rounded-full border-4 border-accent bg-surface flex items-center justify-center font-bold text-text',
        sizes[size],
        className
      )}
    >
      {score}
    </div>
  );
}
