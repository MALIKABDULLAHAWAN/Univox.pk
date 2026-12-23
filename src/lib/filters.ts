import type { Tier } from './ranking.ts';

export type FilterableUniversity = {
  name: string;
  city: string;
  province: string;
  tier: Tier | null;
  score: number | null;
  reviewCount: number;
  minFee: number | null;
  programs: string[];
  departments: string[];
};

export type Filters = {
  q: string;
  city: string;
  program: string;
  tier: Tier | '';
  budget: number | null;
  sort: 'score' | 'fee' | 'reviews' | 'name';
};

const TIERS: Tier[] = ['Budget-friendly', 'Mid-range', 'Premium'];
const SORTS = ['score', 'fee', 'reviews', 'name'] as const;

/** Reads the query string. Anything unrecognised is ignored rather than failing. */
export function parseFilters(params: Record<string, string | string[] | undefined>): Filters {
  const one = (key: string) => {
    const value = params[key];
    return (Array.isArray(value) ? value[0] : value)?.trim() ?? '';
  };
  const budget = Number(one('budget'));
  const tier = one('tier') as Tier;
  const sort = one('sort') as Filters['sort'];
  return {
    q: one('q').slice(0, 100),
    city: one('city'),
    program: one('program'),
    tier: TIERS.includes(tier) ? tier : '',
    budget: Number.isFinite(budget) && budget > 0 ? budget : null,
    sort: SORTS.includes(sort) ? sort : 'score',
  };
}

export function filterUniversities<T extends FilterableUniversity>(universities: T[], filters: Filters): T[] {
  const words = filters.q.toLowerCase().split(/\s+/).filter(Boolean);
  const result = universities.filter((u) => {
    const haystack = [u.name, u.city, u.province, ...u.programs, ...u.departments].join(' ').toLowerCase();
    if (!words.every((word) => haystack.includes(word))) return false;
    if (filters.city && !u.city.includes(filters.city)) return false;
    if (filters.program && !u.programs.includes(filters.program)) return false;
    if (filters.tier && u.tier !== filters.tier) return false;
    // A budget is a hard limit, not a weight. A university with no fee on record cannot be shown to fit.
    if (filters.budget !== null && (u.minFee === null || u.minFee > filters.budget)) return false;
    return true;
  });
  // Universities without a score or fee go last.
  return result.sort((a, b) => {
    if (filters.sort === 'name') return a.name.localeCompare(b.name);
    if (filters.sort === 'fee') return (a.minFee ?? Infinity) - (b.minFee ?? Infinity);
    if (filters.sort === 'reviews') return b.reviewCount - a.reviewCount;
    return (b.score ?? -1) - (a.score ?? -1) || a.name.localeCompare(b.name);
  });
}
