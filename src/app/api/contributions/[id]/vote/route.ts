import { z } from 'zod';
import { ApiError, readJson, requireUser, route } from '@/lib/api';
import { MIN_REASON_LENGTH } from '@/lib/contribution-rules';
import { castVote, requireMember } from '@/lib/contribution-store';
import { prisma } from '@/lib/prisma';
import { refreshPublicData } from '@/lib/public-cache';
import { rephraseMessage, screenComment } from '@/lib/screening';

const schema = z.object({ agree: z.boolean(), reason: z.string().trim().max(500).optional() });

export const POST = route<{ params: Promise<{ id: string }> }>(async (request, { params }) => {
  const { id } = await params;
  const user = await requireUser();
  const { agree, reason = '' } = await readJson(request, schema);
  const item = await prisma.contribution.findUnique({ where: { id }, select: { departmentId: true, userId: true } });
  if (!item) throw new ApiError(404, 'Not found');
  await requireMember(user.id, item.departmentId);
  if (item.userId === user.id) throw new ApiError(400, 'You cannot vote on your own');
  if (!agree) {
    if (reason.length < MIN_REASON_LENGTH) throw new ApiError(400, 'Say what is wrong, in a few words');
    const screening = screenComment(reason);
    if (screening.outcome === 'rephrase') throw new ApiError(422, rephraseMessage(screening));
  }
  const status = await castVote(user.id, id, agree, reason || null);
  if (status === 'LIVE') refreshPublicData();
  return { success: true, status };
});
