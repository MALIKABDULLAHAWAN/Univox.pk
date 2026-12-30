import { requireUser, route } from '@/lib/api';
import { prisma } from '@/lib/prisma';
import { refreshPublicData } from '@/lib/public-cache';
import { deleteImage } from '@/lib/storage';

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
    prisma.user.update({
      where: { id },
      data: { name: null, email: null, password: null, image: null, emailVerified: null, deletedAt: new Date() },
    }),
  ]);
  refreshPublicData();
  await Promise.all(proofs.map((p) => deleteImage(p.proofFile!)));
});
