import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { ApiError, readJson, route } from '@/lib/api';
import { passwordProblems } from '@/lib/password';
import { prisma } from '@/lib/prisma';
import { resetTokenUser, resetTokenValid } from '@/lib/reset';
import { pseudonymSecret } from '@/lib/server-env';

const schema = z.object({ token: z.string().max(300), password: z.string() });
const EXPIRED = 'That link has expired or was already used. Ask for a new one.';

export const POST = route(async (request) => {
  const { token, password } = await readJson(request, schema);
  const user = await prisma.user.findUnique({
    where: { id: resetTokenUser(token) },
    select: { id: true, password: true, emailVerified: true, deletedAt: true },
  });
  if (!user || user.deletedAt || !resetTokenValid(pseudonymSecret(), token, user.password)) throw new ApiError(400, EXPIRED);
  const problems = passwordProblems(password);
  if (problems.length) throw new ApiError(400, `Password needs: ${problems.join(', ')}`);
  // Matching the old hash makes the link work once, even if it is sent twice at once.
  const { count } = await prisma.user.updateMany({
    where: { id: user.id, password: user.password },
    data: { password: await bcrypt.hash(password, 12), emailVerified: user.emailVerified ?? new Date() },
  });
  if (!count) throw new ApiError(400, EXPIRED);
  return { success: true };
});
