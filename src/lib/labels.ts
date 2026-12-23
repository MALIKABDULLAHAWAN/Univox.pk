import type { Tier } from './ranking.ts';

/** What people read for each price band. */
export const TIER_LABELS: Record<Tier, string> = {
  'Budget-friendly': 'Under PKR 250k',
  'Mid-range': 'PKR 250k–600k',
  Premium: 'PKR 600k+',
};

/** The short form in brackets at the end of a name, where the university uses one. */
function bracketed(name: string) {
  return name.match(/\(([A-Za-z][A-Za-z&-]*(?: [A-Z][a-z]+)?)\)$/)?.[1];
}

/** "National University of Sciences & Technology (NUST)" becomes "NUST". */
export function shortName(name: string) {
  const short = bracketed(name);
  if (short) return short;
  const plain = name.replace(/^The /, '');
  const place = plain.match(/^University of (?:the )?(.+)$/)?.[1];
  if (place) return `Uni of ${place}`;
  const [first, second] = plain.split(/\s+-\s+|-|\s+/);
  // "Air" or "National" says too little alone.
  return second && (first.length < 4 || first === 'National' || first === 'Women') ? `${first} ${second}` : first;
}

/** The letters in a university's tile: "COMSATS University Islamabad" becomes "CUI". */
export function monogram(name: string) {
  const short = (bracketed(name) ?? name.split(/\s+/)[0]).split(/[-\s]/)[0];
  if (short.length <= 4 && /^[A-Z]{2}/.test(short)) return short;
  return name.split(/\s+/).map((w) => w[0]).filter((c) => /[A-Z]/.test(c)).join('').slice(0, 4);
}

/** 1200000 becomes "1.2M", 95000 becomes "95k". */
export function compactPkr(amount: number) {
  if (amount >= 1_000_000) return `${Math.round(amount / 10_000) / 100}M`;
  return `${Math.round(amount / 1000)}k`;
}
