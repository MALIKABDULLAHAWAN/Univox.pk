import type { Tier } from '@/lib/ranking';
import { cn } from '@/lib/utils';

const styles: Record<Tier, string> = {
  'Budget-friendly': 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300',
  'Mid-range': 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
  Premium: 'bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-300',
};

export default function TierBadge({ tier }: { tier: Tier | null }) {
  if (!tier) return null;
  return <span className={cn('text-xs px-3 py-1 rounded-full font-medium whitespace-nowrap', styles[tier])}>{tier}</span>;
}
