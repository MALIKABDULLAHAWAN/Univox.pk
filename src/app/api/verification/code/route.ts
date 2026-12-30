import { z } from 'zod';
import { ApiError, clientKey, readJson, requireUser, route } from '@/lib/api';
import { mailConfigured } from '@/lib/mail';
import { prisma } from '@/lib/prisma';
import { requestCode } from '@/lib/verification';
import { verificationDeps } from '@/lib/verification-store';

const schema = z.object({ universityId: z.string().min(1), email: z.string().max(254) });

/** Sends a code to an address on the chosen university's domain. */
export const POST = route(async (request) => {
  const user = await requireUser();
  const { universityId, email } = await readJson(request, schema);
  if (!mailConfigured()) throw new ApiError(503, 'Email verification is not set up. Upload your student card instead.');

  const university = await prisma.university.findUnique({ where: { id: universityId } });
  if (!university) throw new ApiError(404, 'University not found');
  const affiliation = await prisma.affiliation.findUnique({ where: { userId_universityId: { userId: user.id, universityId } } });
  if (affiliation?.status === 'VERIFIED') return { status: 'VERIFIED' };

  const problem = await requestCode(verificationDeps(university.name), {
    userId: user.id,
    ip: clientKey(request),
    universityId,
    domains: university.emailDomains,
    email,
  });
  if (problem) throw new ApiError(problem.status, problem.error);
  return { status: 'SENT' };
});
