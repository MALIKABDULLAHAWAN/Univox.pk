/** The verification flow's database, limiter and mail sender, as used by the app. */
import { isDuplicate } from '@/lib/api';
import { allowRequest } from '@/lib/limiter';
import { sendCode } from '@/lib/mail';
import { prisma } from '@/lib/prisma';
import { pseudonymSecret } from '@/lib/server-env';
import { deleteImage } from '@/lib/storage';
import type { VerificationDeps, VerificationStore } from '@/lib/verification';

const store: VerificationStore = {
  async saveCode(userId, universityId, code) {
    await prisma.emailCode.deleteMany({ where: { expiresAt: { lt: new Date() } } });
    await prisma.emailCode.upsert({
      where: { userId_universityId: { userId, universityId } },
      create: { userId, universityId, ...code },
      update: { ...code, attempts: 0 },
    });
  },
  getCode(userId, universityId) {
    return prisma.emailCode.findUnique({ where: { userId_universityId: { userId, universityId } } });
  },
  async useTry(userId, universityId, max) {
    const { count } = await prisma.emailCode.updateMany({
      where: { userId, universityId, attempts: { lt: max } },
      data: { attempts: { increment: 1 } },
    });
    return count === 1;
  },
  async dropCode(userId, universityId) {
    await prisma.emailCode.deleteMany({ where: { userId, universityId } });
  },
  async claim(userId, universityId, emailHash) {
    const where = { userId_universityId: { userId, universityId } };
    const owner = await prisma.verifiedAddress.findUnique({ where: { emailHash } });
    if (owner && owner.userId !== userId) return false;
    const existing = await prisma.affiliation.findUnique({ where });
    const data = {
      method: 'EMAIL' as const,
      status: 'VERIFIED' as const,
      decidedAt: new Date(),
      proofFile: null,
      proofMimeType: null,
    };
    try {
      await prisma.$transaction([
        ...(owner ? [] : [prisma.verifiedAddress.create({ data: { emailHash, userId } })]),
        prisma.affiliation.upsert({ where, create: { userId, universityId, ...data }, update: data }),
        prisma.emailCode.deleteMany({ where: { userId, universityId } }),
      ]);
    } catch (error) {
      // Two accounts finishing with one address at the same moment.
      if (isDuplicate(error)) return false;
      throw error;
    }
    // Verifying by email replaces any card that was waiting to be checked.
    if (existing?.proofFile) await deleteImage(existing.proofFile);
    return true;
  },
};

export function verificationDeps(universityName: string): VerificationDeps {
  return {
    store,
    allow: allowRequest,
    send: (email, code) => sendCode(email, code, universityName),
    secret: pseudonymSecret(),
  };
}
