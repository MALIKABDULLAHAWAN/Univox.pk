import type { Tier } from './ranking.ts';

/** What people read for each price band. */
export const TIER_LABELS: Record<Tier, string> = {
  'Budget-friendly': 'Under PKR 250k',
  'Mid-range': 'PKR 250k–600k',
  Premium: 'PKR 600k+',
};

/** "National University of Sciences & Technology (NUST)" becomes "NUST". */
export function shortName(name: string) {
  return name.match(/\(([A-Z]{2,})\)/)?.[1] ?? name.split(/\s+-\s+|-|\s+/)[0];
}

/** The letters in a university's tile: "COMSATS University Islamabad" becomes "CUI". */
export function monogram(name: string) {
  const short = shortName(name);
  if (short.length <= 4) return short;
  return name.split(/\s+/).map((w) => w[0]).filter((c) => /[A-Z]/.test(c)).join('').slice(0, 4);
}

/** 1200000 becomes "1.2M", 95000 becomes "95k". */
export function compactPkr(amount: number) {
  if (amount >= 1_000_000) return `${Math.round(amount / 10_000) / 100}M`;
  return `${Math.round(amount / 1000)}k`;
}
