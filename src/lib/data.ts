/** Read side of the app: what pages show, with no account details in it. */
import { cache } from 'react';
import { unstable_cache } from 'next/cache';
import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { PUBLIC_DATA, PUBLIC_DATA_SECONDS } from '@/lib/public-cache';
import { scoreUniversities } from '@/lib/ranking';
import { CONFIRMATIONS_FOR_BADGE, pseudonymFor } from '@/lib/review-rules';
import { screenComment } from '@/lib/screening';
import { pseudonymSecret } from '@/lib/server-env';

export function formatPkr(amount: number) {
  return `PKR ${amount.toLocaleString('en-US')}`;
}

export function formatFeeRange(amounts: number[]) {
  if (!amounts.length) return 'Fee not listed';
  const min = Math.min(...amounts);
  const max = Math.max(...amounts);
  return min === max ? `${formatPkr(min)} / year` : `${formatPkr(min)} to ${max.toLocaleString('en-US')} / year`;
}

const cached = { tags: [PUBLIC_DATA], revalidate: PUBLIC_DATA_SECONDS };

async function loadUniversitySummaries() {
  const universities = await prisma.university.findMany({
    include: {
      fees: true,
      scholarships: true,
      departments: { select: { name: true, slug: true } },
      programs: { select: { name: true } },
      reviews: { where: { status: 'PUBLISHED' }, select: { userId: true, overallRating: true, facilities: true } },
    },
    orderBy: { name: 'asc' },
  });

  const results = scoreUniversities(
    universities.map((u) => ({
      id: u.id,
      fees: u.fees,
      scholarshipCount: u.scholarships.length,
      ratings: u.reviews.map((r) => ({ reviewerId: r.userId, overall: r.overallRating, facilities: r.facilities })),
    }))
  );

  return universities.map((u) => {
    const amounts = u.fees.map((f) => f.amount);
    return {
      id: u.id,
      slug: u.slug,
      name: u.name,
      city: u.city,
      province: u.province,
      sector: u.sector,
      campusCities: u.campusCities,
      ...results.get(u.id)!,
      feeRange: formatFeeRange(amounts),
      minFee: amounts.length ? Math.min(...amounts) : null,
      feesChecked: u.fees.length > 0 && u.fees.every((f) => f.lastVerified !== null),
      scholarshipTag: u.scholarships[0]?.title,
      fees: u.fees.map((f) => ({ program: f.programName, amount: f.amount })),
      scholarships: u.scholarships.map((s) => s.title),
      programs: u.fees.map((f) => f.programName),
      plans: [...new Set(u.programs.map((p) => p.name))],
      departments: u.departments.map((d) => d.name),
    };
  });
}

/** Every university with its score computed from current fees and published reviews. */
export const getUniversitySummaries = cache(unstable_cache(loadUniversitySummaries, ['university-summaries-3'], cached));

export type UniversitySummary = Awaited<ReturnType<typeof getUniversitySummaries>>[number];

const reviewInclude = {
  user: { select: { name: true } },
  university: { select: { name: true, slug: true } },
  _count: { select: { confirmations: true, evidence: true } },
  actions: { where: { action: 'approve' }, select: { id: true }, take: 1 },
} satisfies Prisma.ReviewInclude;

async function loadPublishedReviews(
  where: { universityId?: string; departmentId?: string; courseId?: string },
  page: { take?: number; skip?: number } = {}
) {
  const reviews = await prisma.review.findMany({
    where: { ...where, status: 'PUBLISHED' },
    include: reviewInclude,
    orderBy: { createdAt: 'desc' },
    take: page.take ?? 20,
    skip: page.skip,
  });

  return reviews.map((r) => {
    // A display name is free text, so one the filter would stop is never shown.
    const pseudonym =
      r.isAnonymous || !r.user.name || screenComment(r.user.name).outcome !== 'clean'
        ? pseudonymFor(r.userId, r.universityId, pseudonymSecret())
        : r.user.name;
    return {
      id: r.id,
      pseudonym,
      university: r.university.name,
      program: r.program,
      academicYear: r.academicYear,
      rating: r.overallRating,
      curriculum: r.curriculum,
      facilities: r.facilities,
      teaching: r.teaching,
      affordability: r.affordability,
      text: r.comment,
      confirmations: r._count.confirmations,
      isConfirmed: r._count.confirmations >= CONFIRMATIONS_FOR_BADGE,
      // Photos are private, so the badge waits until an admin has seen the review.
      hasEvidence: r._count.evidence > 0 && r.actions.length > 0,
    };
  });
}

export const getPublishedReviews = unstable_cache(loadPublishedReviews, ['published-reviews'], cached);

export type PublicReview = Awaited<ReturnType<typeof getPublishedReviews>>[number];
