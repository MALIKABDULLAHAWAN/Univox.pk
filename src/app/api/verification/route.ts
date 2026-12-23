import { ApiError, requireUser, route } from '@/lib/api';
import { sendVerificationLink } from '@/lib/mail';
import { prisma } from '@/lib/prisma';
import { deleteImage, saveImage } from '@/lib/storage';
import { emailMatchesDomains, newToken } from '@/lib/verification';

export const POST = route(async (request) => {
  const user = await requireUser();
  const form = await request.formData().catch(() => null);
  const universityId = String(form?.get('universityId') ?? '');
  const method = form?.get('method');

  const university = await prisma.university.findUnique({ where: { id: universityId } });
  if (!university) throw new ApiError(404, 'University not found');

  const where = { userId_universityId: { userId: user.id, universityId } };
  const existing = await prisma.affiliation.findUnique({ where });
  if (existing?.status === 'VERIFIED') return { status: 'VERIFIED' };

  if (method === 'EMAIL') {
    if (!user.email || !emailMatchesDomains(user.email, university.emailDomains)) {
      throw new ApiError(400, 'Your account email is not a university address for this institution');
    }
    const { token, tokenHash, expiresAt } = newToken();
    const data = { method: 'EMAIL' as const, status: 'PENDING' as const, tokenHash, tokenExpiresAt: expiresAt };
    await prisma.affiliation.upsert({ where, create: { userId: user.id, universityId, ...data }, update: data });
    const base = process.env.NEXTAUTH_URL ?? request.nextUrl.origin;
    if (!(await sendVerificationLink(user.email, `${base}/verify?token=${token}`))) {
      throw new ApiError(503, 'Email verification is not set up yet. Upload your student card instead.');
    }
    // The email route replaces any card waiting to be checked.
    if (existing?.proofFile) {
      await prisma.affiliation.update({ where, data: { proofFile: null, proofMimeType: null } });
      await deleteImage(existing.proofFile);
    }
    return { status: 'EMAIL_SENT' };
  }

  if (method === 'MODERATOR') {
    const note = String(form?.get('note') ?? '').trim();
    const file = form?.get('file');
    if (note.length < 5) throw new ApiError(400, 'Tell us your department and program');
    if (!(file instanceof File) || file.size === 0) {
      throw new ApiError(400, 'Attach a photo of your student card or fee voucher');
    }
    const saved = await saveImage(file);
    if (existing?.proofFile) await deleteImage(existing.proofFile);
    const data = {
      method: 'MODERATOR' as const,
      status: 'PENDING' as const,
      note: note.slice(0, 500),
      proofFile: saved.name,
      proofMimeType: saved.mimeType,
      tokenHash: null,
      tokenExpiresAt: null,
    };
    await prisma.affiliation.upsert({ where, create: { userId: user.id, universityId, ...data }, update: data });
    return { status: 'PENDING' };
  }

  throw new ApiError(400, 'Choose a verification method');
});
