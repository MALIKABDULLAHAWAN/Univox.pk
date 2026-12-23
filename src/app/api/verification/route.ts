import { ApiError, requireUser, route } from '@/lib/api';
import { prisma } from '@/lib/prisma';
import { deleteImage, saveImage } from '@/lib/storage';

/** A student card or fee voucher for a moderator to check. Email codes are in ./code. */
export const POST = route(async (request) => {
  const user = await requireUser();
  const form = await request.formData().catch(() => null);
  const universityId = String(form?.get('universityId') ?? '');

  const university = await prisma.university.findUnique({ where: { id: universityId } });
  if (!university) throw new ApiError(404, 'University not found');

  const where = { userId_universityId: { userId: user.id, universityId } };
  const existing = await prisma.affiliation.findUnique({ where });
  if (existing?.status === 'VERIFIED') return { status: 'VERIFIED' };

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
  };
  await prisma.affiliation.upsert({ where, create: { userId: user.id, universityId, ...data }, update: data });
  return { status: 'PENDING' };
});
