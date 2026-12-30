import { z } from 'zod';
import { ApiError, readJson, requireUser, route } from '@/lib/api';
import { findDuplicate, PENDING_PER_STUDENT } from '@/lib/contribution-rules';
import { requireMember } from '@/lib/contribution-store';
import { prisma } from '@/lib/prisma';
import { rephraseMessage, screenComment } from '@/lib/screening';

const id = z.string().min(1);
const title = z.string().trim().min(3).max(120);
const link = z.string().trim().max(500).url().startsWith('https://');

const schema = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('COURSE'),
    departmentId: id,
    title,
    code: z.string().trim().min(2).max(20).regex(/[A-Za-z0-9]/),
    semester: z.number().int().min(1).max(12),
    credits: z.string().trim().regex(/^\d{1,2}(\+\d{1,2})?$/),
    sourceUrl: link,
    fixesCourseId: id.optional(),
  }),
  z.object({
    kind: z.literal('INFO'),
    departmentId: id,
    title,
    details: z.string().trim().min(20).max(1000),
    sourceUrl: link.optional(),
    replacesId: id.optional(),
  }),
]);

export const POST = route(async (request) => {
  const user = await requireUser();
  const input = await readJson(request, schema);
  const { departmentId, kind } = input;
  await requireMember(user.id, departmentId);
  if ((await prisma.contribution.count({ where: { userId: user.id, status: 'PENDING' } })) >= PENDING_PER_STUDENT) {
    throw new ApiError(409, `You have ${PENDING_PER_STUDENT} waiting already. Add more once some are decided.`);
  }

  if (input.kind === 'COURSE') {
    const screening = screenComment(`${input.code} ${input.title}`);
    // Only insults and names are refused. Course titles like Islamic Studies are fine.
    if (screening.outcome === 'rephrase') throw new ApiError(422, rephraseMessage(screening));
    const code = input.code.toUpperCase();
    const listed = await prisma.course.findMany({ where: { departmentId }, select: { id: true, code: true, title: true } });
    const target = input.fixesCourseId;
    if (target && !listed.some((c) => c.id === target)) throw new ApiError(404, 'That course is not in your department');
    if (findDuplicate(listed, { code, title: input.title }, target)) throw new ApiError(409, 'That course is already listed');
    const open = await prisma.contribution.findMany({
      where: { departmentId, kind, status: 'PENDING' },
      select: { id: true, code: true, title: true, courseId: true, isFix: true },
    });
    if (target && open.some((c) => c.isFix && c.courseId === target)) {
      throw new ApiError(409, 'A correction for this course is already being voted on');
    }
    if (findDuplicate(open.filter((c) => !c.isFix), { code, title: input.title })) {
      throw new ApiError(409, 'A classmate has added this already. Vote on theirs.');
    }
    await prisma.contribution.create({
      data: {
        departmentId,
        userId: user.id,
        kind,
        title: input.title,
        code,
        semester: input.semester,
        credits: input.credits,
        sourceUrl: input.sourceUrl,
        courseId: target,
        isFix: Boolean(target),
      },
    });
  } else {
    const screening = screenComment(`${input.title}\n${input.details}`);
    if (screening.outcome === 'rephrase') throw new ApiError(422, rephraseMessage(screening));
    const target = input.replacesId;
    if (target) {
      const note = await prisma.contribution.findFirst({ where: { id: target, departmentId, kind, status: 'LIVE' } });
      if (!note) throw new ApiError(404, 'That note is not in your department');
      if (await prisma.contribution.count({ where: { replacesId: target, status: 'PENDING' } })) {
        throw new ApiError(409, 'A correction for this note is already being voted on');
      }
    }
    await prisma.contribution.create({
      data: {
        departmentId,
        userId: user.id,
        kind,
        title: input.title,
        details: input.details,
        sourceUrl: input.sourceUrl,
        replacesId: target,
        isFix: Boolean(target),
        needsAdmin: screening.outcome === 'hold',
      },
    });
  }
});
