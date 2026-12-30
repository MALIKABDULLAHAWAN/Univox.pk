import { monogram } from '@/lib/labels';
import { cn } from '@/lib/utils';

const SIZES = {
  sm: 'h-11 w-11 rounded-md text-xs',
  md: 'h-16 w-16 rounded-lg text-sm',
  lg: 'h-24 w-24 rounded-lg text-xl',
};

export default function Avatar({ name, size = 'sm' }: { name: string; slug: string; size?: keyof typeof SIZES }) {
  return (
    <span aria-hidden className={cn('grid shrink-0 place-items-center border border-border bg-surface-muted font-semibold text-text-muted', SIZES[size])}>
      {monogram(name)}
    </span>
  );
}
