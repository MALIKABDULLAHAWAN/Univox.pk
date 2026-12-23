import { z } from 'zod';
import { ApiError, clientKey, readJson, route } from '@/lib/api';
import { prisma } from '@/lib/prisma';
import { createRateLimiter } from '@/lib/rate-limit';

const allow = createRateLimiter(5, 60 * 60 * 1000);

const schema = z.object({
  name: z.string().trim().min(2).max(120),
  institution: z.string().trim().min(2).max(200),
  officialEmail: z.string().trim().email(),
  reviewUrl: z.string().trim().url().max(500),
  reason: z.enum(['DEFAMATION', 'FALSE_FACTS', 'PRIVACY_VIOLATION', 'COPYRIGHT', 'OTHER']),
  details: z.string().trim().min(10).max(5000),
});

export const POST = route(async (request) => {
  if (!allow(clientKey(request))) throw new ApiError(429, 'Too many requests. Try again later.');
  await prisma.takedownRequest.create({ data: await readJson(request, schema) });
});
