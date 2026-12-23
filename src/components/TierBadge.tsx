import { TIER_LABELS } from '@/lib/labels';
import type { Tier } from '@/lib/ranking';

export default function TierBadge({ tier }: { tier: Tier | null }) {
  if (!tier) return null;
  return <span className="whitespace-nowrap rounded-full bg-primary-soft px-3 py-1 text-xs font-bold text-primary">{TIER_LABELS[tier]}</span>;
}
