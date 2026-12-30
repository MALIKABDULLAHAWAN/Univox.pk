import { NextResponse } from 'next/server';
import { route } from '@/lib/api';
import { getUniversitySummaries } from '@/lib/data';
import type { SearchEntry } from '@/lib/search-entry';

/** Every university's name and place, small enough to search on the phone itself. */
export const GET = route(async () => {
  const list: SearchEntry[] = (await getUniversitySummaries()).map((u) => [u.slug, u.name, u.city, u.province, u.campusCities]);
  return NextResponse.json(list, { headers: { 'Cache-Control': 'public, max-age=600, s-maxage=3600, stale-while-revalidate=86400' } });
});
