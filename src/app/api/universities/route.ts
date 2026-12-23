import { z } from 'zod';
import { ApiError, isDuplicate, readJson, requireUser, route } from '@/lib/api';
import { getUniversitySummaries } from '@/lib/data';
import { filterUniversities, parseFilters } from '@/lib/filters';
import { prisma } from '@/lib/prisma';
import { refreshPublicData } from '@/lib/public-cache';

export const GET = route(async (request) => {
  const filters = parseFilters(Object.fromEntries(request.nextUrl.searchParams));
  return { universities: filterUniversities(await getUniversitySummaries(), filters) };
});

const schema = z.object({
  name: z.string().trim().min(3).max(200),
  city: z.string().trim().min(2).max(80),
  province: z.string().trim().min(2).max(80),
  websiteUrl: z.string().url().optional(),
});

export const POST = route(async (request) => {
  const user = await requireUser();
  if (user.role !== 'ADMIN') throw new ApiError(403, 'Admins only');
  const data = await readJson(request, schema);
  const slug = data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  try {
    const university = await prisma.university.create({ data: { ...data, slug } });
    refreshPublicData();
    return { university };
  } catch (error) {
    if (isDuplicate(error)) throw new ApiError(409, 'That university already exists');
    throw error;
  }
});
