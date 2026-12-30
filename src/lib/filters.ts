import { shortName } from './labels.ts';
import type { Tier } from './ranking.ts';

export type FilterableUniversity = {
  name: string;
  city: string;
  province: string;
  sector?: string | null;
  campusCities?: string[];
  tier: Tier | null;
  score: number | null;
  reviewCount: number;
  minFee: number | null;
  programs: string[];
  /** Programs with a study plan here, which may have no fee listed. */
  plans?: string[];
  departments: string[];
};

export type Filters = {
  q: string;
  city: string;
  province: string;
  sector: string;
  program: string;
  tier: Tier | '';
  budget: number | null;
  sort: 'score' | 'fee' | 'reviews' | 'name';
};

const TIERS: Tier[] = ['Budget-friendly', 'Mid-range', 'Premium'];
const SECTORS = ['Public', 'Private'];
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
  const sector = one('sector');
  return {
    q: one('q').slice(0, 100),
    city: one('city'),
    province: one('province'),
    sector: SECTORS.includes(sector) ? sector : '',
    program: one('program'),
    tier: TIERS.includes(tier) ? tier : '',
    budget: Number.isFinite(budget) && budget > 0 ? budget : null,
    sort: SORTS.includes(sort) ? sort : 'score',
  };
}

/** Short forms people type for a province. */
const PROVINCE_ALIASES: Record<string, string> = {
  'Khyber Pakhtunkhwa': 'KPK KP',
  'Azad Jammu & Kashmir': 'AJK Azad Kashmir and',
  'Gilgit-Baltistan': 'GB Gilgit Baltistan',
  Islamabad: 'ICT Federal',
};

/** Every city a university teaches in, its main one first. */
export const citiesOf = (u: Pick<FilterableUniversity, 'city' | 'campusCities'>) => [u.city, ...(u.campusCities ?? [])];

/** The choices for the city, province and program menus. */
export function filterOptions(universities: FilterableUniversity[]) {
  const unique = (values: string[]) => [...new Set(values)].sort((a, b) => a.localeCompare(b));
  return {
    cities: unique(universities.flatMap(citiesOf)),
    provinces: unique(universities.map((u) => u.province)),
    programs: unique(universities.flatMap((u) => u.programs)),
  };
}

/** Lower is a closer match: the short name itself, then the start of a name, then anywhere. */
function closeness(u: FilterableUniversity, q: string) {
  const short = shortName(u.name).toLowerCase();
  if (short === q || short.split(/[-\s]/).includes(q)) return 0;
  const wordsOf = (text: string) => text.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w && !['the', 'of', 'and'].includes(w));
  const name = wordsOf(u.name.replace(/\s*\([^)]*\)$/, ''));
  const asked = wordsOf(q);
  // "punjab university" is the University of the Punjab, whatever the order.
  if (asked.length === name.length && asked.every((w) => name.includes(w))) return 0;
  if (u.name.toLowerCase().startsWith(q)) return 1;
  return asked.every((w) => name.includes(w)) ? 2 : 3;
}

export function filterUniversities<T extends FilterableUniversity>(universities: T[], filters: Filters): T[] {
  const q = filters.q.toLowerCase().trim();
  const words = q.split(/\s+/).filter(Boolean);
  const result = universities.filter((u) => {
    const haystack = [
      u.name, ...citiesOf(u), u.province, PROVINCE_ALIASES[u.province] ?? '', u.sector ?? '', ...u.programs, ...(u.plans ?? []), ...u.departments,
    ].join(' ').toLowerCase();
    if (!words.every((word) => haystack.includes(word))) return false;
    if (filters.city && !citiesOf(u).includes(filters.city)) return false;
    if (filters.province && u.province !== filters.province) return false;
    if (filters.sector && u.sector !== filters.sector) return false;
    if (filters.program && !u.programs.includes(filters.program)) return false;
    if (filters.tier && u.tier !== filters.tier) return false;
    // A budget is a hard limit, not a weight. A university with no fee on record cannot be shown to fit.
    if (filters.budget !== null && (u.minFee === null || u.minFee > filters.budget)) return false;
    return true;
  });
  // Universities without a score or fee go last. With nothing else to go by, those
  // with reviews or a listed fee come before those with only a name.
  return result.sort((a, b) => {
    if (filters.sort === 'name') return a.name.localeCompare(b.name);
    if (filters.sort === 'fee') return (a.minFee ?? Infinity) - (b.minFee ?? Infinity);
    if (filters.sort === 'reviews') return b.reviewCount - a.reviewCount;
    return (
      (q ? closeness(a, q) - closeness(b, q) : 0) ||
      (b.score ?? -1) - (a.score ?? -1) ||
      b.reviewCount - a.reviewCount ||
      Number(b.minFee !== null) - Number(a.minFee !== null) ||
      a.name.localeCompare(b.name)
    );
  });
}
