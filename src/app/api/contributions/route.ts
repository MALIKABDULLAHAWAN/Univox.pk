import { z } from 'zod';
import { ApiError, readJson, requireUser, route } from '@/lib/api';
import { codeKey, findDuplicate, PENDING_PER_STUDENT } from '@/lib/contribution-rules';
import { requireMember } from '@/lib/contribution-store';
import { departmentCourses, ensureCourse } from '@/lib/department-courses';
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
    // A new course needs a code and credit hours. A correction may leave them to the study plan.
    code: z.string().trim().max(20).default(''),
    /** Left out for an elective with no set semester. */
    semester: z.number().int().min(1).max(12).optional(),
    credits: z.string().trim().regex(/^(\d{1,2}(\+\d{1,2})?)?$/).default(''),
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
    const target = input.fixesCourseId;
    if (!target && (codeKey(code).length < 2 || !input.credits)) throw new ApiError(400, 'Give the course code and its credit hours');
    const listed = (await departmentCourses(departmentId)).filter((c) => !c.slot).map((c) => ({ id: c.ref, code: c.code, title: c.title }));
    if (target && !listed.some((c) => c.id === target)) throw new ApiError(404, 'That course is not in your department');
    if (findDuplicate(listed, { code, title: input.title }, target)) throw new ApiError(409, 'That course is already listed');
    const courseId = target ? await ensureCourse(departmentId, target) : undefined;
    const open = await prisma.contribution.findMany({
      where: { departmentId, kind, status: 'PENDING' },
      select: { id: true, code: true, title: true, courseId: true, isFix: true },
    });
    if (courseId && open.some((c) => c.isFix && c.courseId === courseId)) {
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
        credits: input.credits || null,
        sourceUrl: input.sourceUrl,
        courseId,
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
