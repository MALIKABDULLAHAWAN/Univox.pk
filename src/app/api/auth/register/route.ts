import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { ApiError, isDuplicate, readJson, route } from '@/lib/api';
import { passwordProblems } from '@/lib/password';
import { prisma } from '@/lib/prisma';

const schema = z.object({
  name: z.string().trim().min(2).max(60),
  email: z.string().trim().toLowerCase().email(),
  password: z.string(),
});

export const POST = route(async (request) => {
  const { name, email, password } = await readJson(request, schema);
  const problems = passwordProblems(password);
  if (problems.length) throw new ApiError(400, `Password needs: ${problems.join(', ')}`);
  try {
    await prisma.user.create({ data: { name, email, password: await bcrypt.hash(password, 12) } });
  } catch (error) {
    if (isDuplicate(error)) throw new ApiError(409, 'An account with this email already exists');
    throw error;
  }
});
