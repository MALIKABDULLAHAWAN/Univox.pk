/** Departments, what students add to them, and the votes on it. */
import type { Contribution, Prisma } from '@prisma/client';
import { ApiError } from '@/lib/api';
import { findDuplicate, courseSlug, goesLive } from '@/lib/contribution-rules';
import { prisma } from '@/lib/prisma';

/**
 * A student picks once. Verified students can, and so can those whose card is
 * still waiting, because they may already write reviews.
 */
export async function chooseDepartment(userId: string, departmentId: string) {
  const department = await prisma.department.findUnique({ where: { id: departmentId }, select: { universityId: true } });
  if (!department) throw new ApiError(404, 'Department not found');
  const affiliation = await prisma.affiliation.findUnique({
    where: { userId_universityId: { userId, universityId: department.universityId } },
  });
  if (affiliation?.status !== 'VERIFIED' && !(affiliation?.status === 'PENDING' && affiliation.method === 'MODERATOR')) {
    throw new ApiError(403, 'Verify that you study at this university first');
  }
  const { count } = await prisma.user.updateMany({ where: { id: userId, departmentId: null }, data: { departmentId } });
  if (!count) throw new ApiError(409, 'Your department is already set. Only a univox admin can change it.');
}

/** The user's own department, and whether they are verified at its university. */
export async function getMembership(user: { id: string; departmentId: string | null }) {
  if (!user.departmentId) return null;
  const department = await prisma.department.findUnique({ where: { id: user.departmentId }, include: { university: true } });
  if (!department) return null;
  const affiliation = await prisma.affiliation.findUnique({
    where: { userId_universityId: { userId: user.id, universityId: department.universityId } },
    select: { status: true },
  });
  return { department, verified: affiliation?.status === 'VERIFIED' };
}

/** Adding and voting are for verified students of that department. */
export async function requireMember(userId: string, departmentId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { id: true, departmentId: true } });
  const membership = user && (await getMembership(user));
  if (membership?.department.id !== departmentId || !membership.verified) {
    throw new ApiError(403, 'Only verified students of this department can do that');
  }
}

/** Open items in their department that this student has not voted on. */
export function waitingForVote(userId: string, departmentId: string) {
  return { departmentId, status: 'PENDING', userId: { not: userId }, votes: { none: { userId } } } satisfies Prisma.ContributionWhereInput;
}

/**
 * Puts an item on the site. Returns false, changing nothing, when the course has
 * meanwhile been listed some other way.
 */
export async function publish(tx: Prisma.TransactionClient, item: Contribution) {
  let courseId = item.courseId;
  if (item.kind === 'COURSE') {
    const listed = await tx.course.findMany({
      where: { departmentId: item.departmentId },
      select: { id: true, code: true, title: true, slug: true },
    });
    const facts = { code: item.code!, title: item.title, semester: item.semester, credits: item.credits, sourceUrl: item.sourceUrl };
    if (item.isFix && !courseId) return false;
    if (findDuplicate(listed, facts, item.isFix ? courseId : null)) return false;
    if (item.isFix) {
      await tx.course.update({ where: { id: courseId! }, data: facts });
    } else {
      const slug = courseSlug(facts.code, new Set(listed.map((c) => c.slug)));
      courseId = (await tx.course.create({ data: { ...facts, slug, departmentId: item.departmentId } })).id;
    }
  } else if (item.replacesId) {
    await tx.contribution.updateMany({
      where: { id: item.replacesId, departmentId: item.departmentId, status: 'LIVE' },
      data: { status: 'REJECTED', adminNote: 'Replaced by a newer note', decidedAt: new Date() },
    });
  }
  await tx.contribution.update({ where: { id: item.id }, data: { status: 'LIVE', courseId, decidedAt: new Date() } });
  return true;
}

/** Records one vote and publishes the item if that was the one it needed. */
export async function castVote(userId: string, id: string, agree: boolean, reason: string | null) {
  // Serializable, so an agreement cannot publish past a disagreement sent at the same moment.
  const attempt = () =>
    prisma.$transaction(
      async (tx) => {
        const item = await tx.contribution.findUnique({ where: { id }, include: { department: { select: { universityId: true } } } });
        if (!item || item.status !== 'PENDING') throw new ApiError(404, 'This is no longer open for votes');
        const vote = { agree, reason: agree ? null : reason };
        await tx.contributionVote.upsert({
          where: { contributionId_userId: { contributionId: id, userId } },
          create: { contributionId: id, userId, ...vote },
          update: vote,
        });
        // Agreement counts only from people who are still in the department.
        const member = {
          departmentId: item.departmentId,
          deletedAt: null,
          affiliations: { some: { universityId: item.department.universityId, status: 'VERIFIED' as const } },
        };
        const agreed = await tx.contributionVote.count({ where: { contributionId: id, agree: true, user: member } });
        const disagreed = await tx.contributionVote.count({ where: { contributionId: id, agree: false } });
        if (!goesLive({ agree: agreed, disagree: disagreed, needsAdmin: item.needsAdmin })) return 'PENDING' as const;
        const { department: _, ...row } = item;
        if (await publish(tx, row)) return 'LIVE' as const;
        await tx.contribution.update({ where: { id }, data: { status: 'REJECTED', adminNote: 'Already listed', decidedAt: new Date() } });
        return 'REJECTED' as const;
      },
      { isolationLevel: 'Serializable' }
    );

  for (let tries = 1; ; tries++) {
    try {
      return await attempt();
    } catch (error) {
      // Two votes collided. The next try sees the other one.
      if ((error as { code?: string }).code !== 'P2034' || tries === 3) throw error;
    }
  }
}
