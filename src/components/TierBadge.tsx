import { TIER_LABELS } from '@/lib/labels';
import type { Tier } from '@/lib/ranking';

export default function TierBadge({ tier }: { tier: Tier | null }) {
  if (!tier) return null;
  return <span className="whitespace-nowrap">· {TIER_LABELS[tier]}</span>;
}
