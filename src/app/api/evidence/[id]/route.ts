import { ApiError, requireModerator, route } from '@/lib/api';
import { prisma } from '@/lib/prisma';
import { imageResponse, readImage } from '@/lib/storage';
import { NextResponse } from 'next/server';

/** Evidence and enrolment proofs are only ever shown to moderators. */
export const GET = route<{ params: Promise<{ id: string }> }>(async (request, { params }) => {
  const { id } = await params;
  await requireModerator();
  const isProof = request.nextUrl.searchParams.get('kind') === 'proof';
  const record = isProof
    ? await prisma.affiliation
        .findUnique({ where: { id } })
        .then((a) => (a?.proofFile ? { name: a.proofFile, mimeType: a.proofMimeType! } : null))
    : await prisma.evidence
        .findUnique({ where: { id } })
        .then((e) => (e ? { name: e.fileUrl, mimeType: e.mimeType } : null));
  if (!record) throw new ApiError(404, 'File not found');
  const image = imageResponse(await readImage(record.name), record.mimeType);
  return new NextResponse(image.body, { headers: image.headers });
});
