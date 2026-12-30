import { z } from 'zod';
import { ApiError, clientKey, readJson, route } from '@/lib/api';
import { allowRequest } from '@/lib/limiter';
import { mailConfigured, sendResetLink } from '@/lib/mail';
import { prisma } from '@/lib/prisma';
import { resetToken } from '@/lib/reset';
import { pseudonymSecret } from '@/lib/server-env';
import { siteUrl } from '@/lib/site';
import { SENDS_PER_DAY_FOR_EVERYONE } from '@/lib/verification';

const schema = z.object({ email: z.string().trim().toLowerCase().email().max(254) });
const HOUR = 60 * 60 * 1000;

/** Emails a reset link. The answer is the same whether or not there is an account. */
export const POST = route(async (request) => {
  const { email } = await readJson(request, schema);
  if (!mailConfigured()) throw new ApiError(503, 'Password reset by email is not set up yet');
  const within =
    (await allowRequest('reset-ip', clientKey(request), 10, HOUR)) &&
    (await allowRequest('reset-address', email, 3, HOUR));
  if (!within) throw new ApiError(429, 'Too many tries. Wait an hour and try again.');

  const user = await prisma.user.findUnique({ where: { email }, select: { id: true, password: true, deletedAt: true } });
  // The daily total is shared with the verification codes, and only real accounts use it.
  if (user && !user.deletedAt && (await allowRequest('code-all', 'all', SENDS_PER_DAY_FOR_EVERYONE, 24 * HOUR))) {
    // In the part after "#", which browsers do not send to any server.
    const link = `${siteUrl()}/auth/reset#${resetToken(pseudonymSecret(), user.id, user.password)}`;
    await sendResetLink(email, link);
  }
  return { success: true };
});
