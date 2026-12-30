import { filterUniversities, parseFilters } from './filters.ts';

/** slug, name, city, province, other campus cities */
export type SearchEntry = [string, string, string, string, string[]];

/** The same matching and order as the universities page, on the small list. */
export function findUniversities(entries: SearchEntry[], q: string) {
  const list = entries.map(([slug, name, city, province, campusCities]) => ({
    slug, name, city, province, campusCities, tier: null, score: null, reviewCount: 0, minFee: null, programs: [], departments: [],
  }));
  return filterUniversities(list, parseFilters({ q }));
}
