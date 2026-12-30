import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { ApiError, readJson, requireUser, route } from '@/lib/api';
import { chooseDepartment } from '@/lib/contribution-store';
import { allowRequest } from '@/lib/limiter';
import { passwordProblems } from '@/lib/password';
import { prisma } from '@/lib/prisma';
import { refreshPublicData } from '@/lib/public-cache';
import { screenComment } from '@/lib/screening';
import { deleteImage } from '@/lib/storage';

/** One setting at a time: the display name, the password, name privacy, or the department. */
const changes = z.union([
  z.object({ name: z.string().trim().min(2).max(60) }).strict(),
  z.object({ currentPassword: z.string().min(1), newPassword: z.string() }).strict(),
  z.object({ hideName: z.boolean(), reviewId: z.string().min(1).optional() }).strict(),
  z.object({ departmentId: z.string().min(1) }).strict(),
]);

export const PATCH = route(async (request) => {
  const { id } = await requireUser();
  const change = await readJson(request, changes);

  if ('name' in change) {
    // Public pages would swap such a name for a code, so say so now.
    if (screenComment(change.name).outcome !== 'clean') throw new ApiError(422, 'Please choose a different name');
    await prisma.user.update({ where: { id }, data: { name: change.name } });
  } else if ('newPassword' in change) {
    if (!(await allowRequest('password', id, 5, 15 * 60 * 1000))) {
      throw new ApiError(429, 'Too many tries. Wait 15 minutes and try again.');
    }
    const user = await prisma.user.findUnique({ where: { id }, select: { password: true } });
    if (!user?.password) throw new ApiError(409, 'This account signs in with Google, so it has no password here');
    if (!(await bcrypt.compare(change.currentPassword, user.password))) {
      throw new ApiError(400, 'Your current password is not right');
    }
    const problems = passwordProblems(change.newPassword);
    if (problems.length) throw new ApiError(400, `Password needs: ${problems.join(', ')}`);
    await prisma.user.update({ where: { id }, data: { password: await bcrypt.hash(change.newPassword, 12) } });
    return { success: true };
  } else if ('departmentId' in change) {
    await chooseDepartment(id, change.departmentId);
    return { success: true };
  } else {
    // The user id in the filter keeps this to the caller's own reviews.
    const { count } = await prisma.review.updateMany({
      where: { userId: id, ...(change.reviewId ? { id: change.reviewId } : {}) },
      data: { isAnonymous: change.hideName },
    });
    if (change.reviewId && !count) throw new ApiError(404, 'Review not found');
  }
  // Published reviews may show the name.
  refreshPublicData();
  return { success: true };
});

/**
 * Removes personal details. Reviews stay, under their pseudonym, with nothing
 * left that names their author. Ones by an author no one had verified yet go,
 * because nobody can check them any more.
 */
export const DELETE = route(async () => {
  const { id } = await requireUser();
  const proofs = await prisma.affiliation.findMany({ where: { userId: id, proofFile: { not: null } } });
  const verified = await prisma.affiliation.findMany({ where: { userId: id, status: 'VERIFIED' }, select: { universityId: true } });
  await prisma.$transaction([
    prisma.review.deleteMany({ where: { userId: id, status: 'PENDING', universityId: { notIn: verified.map((a) => a.universityId) } } }),
    prisma.account.deleteMany({ where: { userId: id } }),
    prisma.session.deleteMany({ where: { userId: id } }),
    prisma.affiliation.deleteMany({ where: { userId: id } }),
    prisma.emailCode.deleteMany({ where: { userId: id } }),
    // The keyed hash stays, so one university address cannot verify a second account.
    prisma.verifiedAddress.updateMany({ where: { userId: id }, data: { userId: null } }),
    prisma.savedUniversity.deleteMany({ where: { userId: id } }),
    // Nobody can answer for what is still waiting. What went live stays, unnamed.
    prisma.contribution.deleteMany({ where: { userId: id, status: 'PENDING' } }),
    prisma.user.update({
      where: { id },
      data: { name: null, email: null, password: null, image: null, departmentId: null, emailVerified: null, deletedAt: new Date() },
    }),
  ]);
  refreshPublicData();
  await Promise.all(proofs.map((p) => deleteImage(p.proofFile!)));
});
