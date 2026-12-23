import { requireUser, route } from '@/lib/api';
import { prisma } from '@/lib/prisma';
import { refreshPublicData } from '@/lib/public-cache';
import { deleteImage } from '@/lib/storage';

/**
 * Removes personal details. Reviews stay, under their pseudonym, with nothing
 * left that names their author.
 */
export const DELETE = route(async () => {
  const { id } = await requireUser();
  const proofs = await prisma.affiliation.findMany({ where: { userId: id, proofFile: { not: null } } });
  await prisma.$transaction([
    prisma.account.deleteMany({ where: { userId: id } }),
    prisma.session.deleteMany({ where: { userId: id } }),
    prisma.affiliation.deleteMany({ where: { userId: id } }),
    prisma.savedUniversity.deleteMany({ where: { userId: id } }),
    prisma.user.update({
      where: { id },
      data: { name: null, email: null, password: null, image: null, emailVerified: null, deletedAt: new Date() },
    }),
  ]);
  refreshPublicData();
  await Promise.all(proofs.map((p) => deleteImage(p.proofFile!)));
});
