import { cn } from '@/lib/utils';

type SkeletonProps = {
  type?: 'text' | 'avatar' | 'button' | 'card' | 'table-row' | 'input';
  width?: string;
  height?: string;
  className?: string;
};

export default function Skeleton({
  type = 'text',
  width,
  height,
  className,
}: SkeletonProps) {
  const sizes = {
    text: { width: width || '100%', height: height || '1.5rem' },
    avatar: { width: width || '2rem', height: height || '2rem' },
    button: { width: width || '10rem', height: height || '2.5rem' },
    card: { width: width || '100%', height: height || '16rem' },
    'table-row': { width: width || '100%', height: height || '3rem' },
    input: { width: width || '100%', height: height || '3rem' },
  };

  const { width: w, height: h } = sizes[type];

  return (
    <div
      className={cn(
        'animate-pulse rounded-full bg-surface-muted',
        className
      )}
      style={{ width: w, height: h }}
    />
  );
}
