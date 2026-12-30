import { NextResponse } from 'next/server';
import { route } from '@/lib/api';
import { searchStudy } from '@/lib/study-search';

/** Programs and courses for the search box. Kept at the edge, so a common search reaches the database once an hour. */
export const GET = route(async (request) => {
  const matches = await searchStudy(request.nextUrl.searchParams.get('q')?.slice(0, 80) ?? '', 4);
  return NextResponse.json(matches, { headers: { 'Cache-Control': 'public, max-age=300, s-maxage=3600, stale-while-revalidate=86400' } });
});
