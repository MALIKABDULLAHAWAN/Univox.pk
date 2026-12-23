import { z } from 'zod';
import { ApiError, readJson, requireUser, route } from '@/lib/api';
import { prisma } from '@/lib/prisma';
import { hashToken } from '@/lib/verification';

const schema = z.object({ token: z.string().min(1) });

/**
 * Needs both the mailed token and a session for the same account, so a link sent
 * to you cannot verify someone else's account.
 */
export const POST = route(async (request) => {
  const user = await requireUser();
  const { token } = await readJson(request, schema);
  const affiliation = await prisma.affiliation.findUnique({ where: { tokenHash: hashToken(token) } });
  if (!affiliation || affiliation.userId !== user.id || !affiliation.tokenExpiresAt) {
    throw new ApiError(400, 'This link is not valid for your account');
  }
  if (affiliation.tokenExpiresAt < new Date()) throw new ApiError(400, 'This link has expired');
  const now = new Date();
  await prisma.$transaction([
    prisma.affiliation.update({
      where: { id: affiliation.id },
      data: { status: 'VERIFIED', decidedAt: now, tokenHash: null, tokenExpiresAt: null },
    }),
    prisma.user.update({ where: { id: user.id }, data: { emailVerified: now } }),
  ]);
});
