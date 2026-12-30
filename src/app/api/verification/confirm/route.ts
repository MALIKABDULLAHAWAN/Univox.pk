import { z } from 'zod';
import { ApiError, readJson, requireUser, route } from '@/lib/api';
import { publishWaitingReviews } from '@/lib/publish';
import { confirmCode } from '@/lib/verification';
import { verificationDeps } from '@/lib/verification-store';

const schema = z.object({
  universityId: z.string().min(1),
  code: z.string().transform((c) => c.replace(/\s/g, '')).pipe(z.string().regex(/^\d{6}$/)),
});

/** Checks the code typed by the signed-in account that asked for it. */
export const POST = route(async (request) => {
  const user = await requireUser();
  const { universityId, code } = await readJson(request, schema);
  const problem = await confirmCode(verificationDeps(''), { userId: user.id, universityId, code });
  if (problem) throw new ApiError(problem.status, problem.error);
  await publishWaitingReviews(user.id, universityId);
  return { status: 'VERIFIED' };
});
