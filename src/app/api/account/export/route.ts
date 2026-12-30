import { NextResponse } from 'next/server';
import { requireUser, route } from '@/lib/api';
import { prisma } from '@/lib/prisma';

/** A copy of what the account holds, for its owner. No password, hashes or file paths. */
export const GET = route(async () => {
  const { id, name, email, departmentId } = await requireUser();
  const university = { select: { name: true } };
  const [affiliations, reviews, saved, confirmations, reports, department, contributions, votes] = await Promise.all([
    prisma.affiliation.findMany({
      where: { userId: id },
      select: { university, method: true, status: true, note: true, createdAt: true, decidedAt: true },
    }),
    prisma.review.findMany({
      where: { userId: id },
      orderBy: { createdAt: 'desc' },
      select: {
        university,
        program: true,
        enrollmentYear: true,
        academicYear: true,
        overallRating: true,
        curriculum: true,
        facilities: true,
        teaching: true,
        affordability: true,
        comment: true,
        isAnonymous: true,
        status: true,
        createdAt: true,
        updatedAt: true,
      },
    }),
    prisma.savedUniversity.findMany({ where: { userId: id }, select: { university, createdAt: true } }),
    prisma.confirmation.findMany({ where: { userId: id }, select: { reviewId: true, createdAt: true } }),
    prisma.flag.findMany({ where: { userId: id }, select: { reviewId: true, reason: true, comment: true, createdAt: true } }),
    departmentId ? prisma.department.findUnique({ where: { id: departmentId }, select: { name: true, university } }) : null,
    prisma.contribution.findMany({
      where: { userId: id },
      select: { kind: true, status: true, title: true, code: true, semester: true, credits: true, details: true, sourceUrl: true, createdAt: true },
    }),
    prisma.contributionVote.findMany({ where: { userId: id }, select: { contributionId: true, agree: true, reason: true, createdAt: true } }),
  ]);
  const data = { exportedAt: new Date(), name, email, department, affiliations, reviews, saved, confirmations, reports, contributions, votes };
  return new NextResponse(JSON.stringify(data, null, 2), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Disposition': 'attachment; filename="univox-my-data.json"',
      'Cache-Control': 'no-store',
    },
  });
});
