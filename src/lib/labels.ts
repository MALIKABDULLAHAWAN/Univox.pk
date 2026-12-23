import type { Tier } from './ranking.ts';

/** What people read for each price band. */
export const TIER_LABELS: Record<Tier, string> = {
  'Budget-friendly': 'Under PKR 250k',
  'Mid-range': 'PKR 250k–600k',
  Premium: 'PKR 600k+',
};

/** "National University of Sciences & Technology (NUST)" becomes "NUST". */
export function shortName(name: string) {
  const inBrackets = name.match(/\(([A-Z]{2,})\)/)?.[1];
  if (inBrackets) return inBrackets;
  const [first] = name.split(/\s+-\s+|-|\s+/);
  if (first.length <= 4) return first;
  return name
    .split(/\s+/)
    .filter((w) => /^[A-Z]/.test(w))
    .map((w) => (w === w.toUpperCase() ? w : w[0]))
    .join('')
    .slice(0, 4);
}

/** 1200000 becomes "1.2M", 95000 becomes "95k". */
export function compactPkr(amount: number) {
  if (amount >= 1_000_000) return `${Math.round(amount / 10_000) / 100}M`;
  return `${Math.round(amount / 1000)}k`;
}
