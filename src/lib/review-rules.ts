import { createHash, createHmac } from 'node:crypto';

export const CONFIRMATIONS_FOR_BADGE = 3;
export const MIN_COMMENT_LENGTH = 50;
export const MAX_COMMENT_LENGTH = 5000;
/** This many open reports hide a review until an admin looks. Only verified students of that university can report. */
export const REPORTS_TO_HIDE = 3;
/** New reviews one account may send in a day, so nobody can flood the site. */
export const REVIEWS_PER_DAY = 10;

/**
 * A verified student's review that passes the filter is published at once.
 * `heldBack` is for reviews that reports or an admin have already stopped:
 * editing those does not put them back on the site.
 */
export function statusForReview(review: { verified: boolean; outcome: 'clean' | 'hold'; heldBack?: boolean }) {
  return review.verified && review.outcome === 'clean' && !review.heldBack ? ('PUBLISHED' as const) : ('PENDING' as const);
}

/** Pakistani academic years start in August: Aug 2026 to Jul 2027 is "2026-27". */
export function academicYearFor(date: Date): string {
  const start = date.getUTCMonth() >= 7 ? date.getUTCFullYear() : date.getUTCFullYear() - 1;
  return `${start}-${String((start + 1) % 100).padStart(2, '0')}`;
}

export type HashedReview = {
  userId: string;
  universityId: string;
  departmentId: string | null;
  courseId: string | null;
  program: string;
  enrollmentYear: number;
  ratings: { overall: number; curriculum?: number; facilities?: number; teaching?: number; affordability?: number };
  comment: string;
  isAnonymous: boolean;
};

/**
 * SHA-256 over a fixed field order plus the timestamp, so a stored revision can
 * be checked again later.
 */
export function hashReview(review: HashedReview, createdAt: Date): string {
  const { ratings: r } = review;
  const canonical = JSON.stringify([
    review.userId,
    review.universityId,
    review.departmentId,
    review.courseId,
    review.program,
    review.enrollmentYear,
    [r.overall, r.curriculum ?? null, r.facilities ?? null, r.teaching ?? null, r.affordability ?? null],
    review.comment,
    review.isAnonymous,
    createdAt.toISOString(),
  ]);
  return createHash('sha256').update(canonical).digest('hex');
}

/**
 * A pseudonym that stays the same for one person at one university and differs
 * between universities, so reviews cannot be linked across them.
 */
export function pseudonymFor(userId: string, universityId: string, secret: string): string {
  const digest = createHmac('sha256', secret).update(`${userId}:${universityId}`).digest('hex');
  return `Student ${digest.slice(0, 6).toUpperCase()}`;
}
