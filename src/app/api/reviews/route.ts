import { isDemo } from '@/lib/preview/demo';
import { z } from 'zod';
import { ApiError, isDuplicate, readJson, requireReviewer, requireUser, route } from '@/lib/api';
import { getPublishedReviews } from '@/lib/data';
import { prisma } from '@/lib/prisma';
import { academicYearFor, hashReview, MAX_COMMENT_LENGTH, MIN_COMMENT_LENGTH } from '@/lib/review-rules';
import { screenComment } from '@/lib/screening';

const star = z.number().int().min(1).max(5);

const reviewSchema = z.object({
  universityId: z.string().min(1),
  departmentId: z.string().min(1).optional(),
  courseId: z.string().min(1).optional(),
  program: z.string().trim().min(2).max(120),
  enrollmentYear: z.number().int().min(1990).max(new Date().getFullYear()),
  ratings: z.object({
    overall: star,
    curriculum: star.optional(),
    facilities: star.optional(),
    teaching: star.optional(),
    affordability: star.optional(),
  }),
  comment: z.string().trim().min(MIN_COMMENT_LENGTH).max(MAX_COMMENT_LENGTH),
  isAnonymous: z.boolean().default(true),
});

export const POST = route(async (request) => {
  if (isDemo()) return Response.json({ id: 'preview', status: 'PENDING' }, { status: 201 });
  const user = await requireUser();
  const input = await readJson(request, reviewSchema);
  const { verified } = await requireReviewer(user.id, input.universityId);
  if (!verified && (await prisma.review.count({ where: { userId: user.id, universityId: input.universityId } })) > 0) {
    throw new ApiError(409, 'You can add another review once a moderator has checked your card');
  }

  let departmentId = input.departmentId ?? null;
  const courseId = input.courseId ?? null;
  if (courseId) {
    const course = await prisma.course.findUnique({ where: { id: courseId }, include: { department: true } });
    if (!course || course.department.universityId !== input.universityId) {
      throw new ApiError(400, 'That course is not at this university');
    }
    if (departmentId && departmentId !== course.departmentId) {
      throw new ApiError(400, 'That course is not in this department');
    }
    departmentId = course.departmentId;
  } else if (departmentId) {
    const department = await prisma.department.findUnique({ where: { id: departmentId } });
    if (department?.universityId !== input.universityId) {
      throw new ApiError(400, 'That department is not at this university');
    }
  }

  const screening = screenComment(input.comment);
  if (screening.outcome === 'rephrase') {
    throw new ApiError(422, 'Please rephrase: your comment contains insulting language');
  }

  const createdAt = new Date();
  const academicYear = academicYearFor(createdAt);
  const hash = hashReview({ ...input, userId: user.id, departmentId, courseId }, createdAt);
  const scopeKey = courseId ? `course:${courseId}:${academicYear}` : `university:${input.universityId}:${academicYear}`;

  try {
    const review = await prisma.review.create({
      data: {
        userId: user.id,
        universityId: input.universityId,
        departmentId,
        courseId,
        academicYear,
        scopeKey,
        program: input.program,
        enrollmentYear: input.enrollmentYear,
        overallRating: input.ratings.overall,
        curriculum: input.ratings.curriculum,
        facilities: input.ratings.facilities,
        teaching: input.ratings.teaching,
        affordability: input.ratings.affordability,
        comment: input.comment,
        isAnonymous: input.isAnonymous,
        screeningNotes: screening.reasons,
        hash,
        createdAt,
        revisions: { create: { comment: input.comment, hash, createdAt } },
      },
    });
    return { success: true, reviewId: review.id };
  } catch (error) {
    if (isDuplicate(error)) throw new ApiError(409, 'You have already reviewed this for the current academic year');
    throw error;
  }
});

const querySchema = z.object({
  universityId: z.string().optional(),
  departmentId: z.string().optional(),
  courseId: z.string().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

/** Published reviews only, with no account details. */
export const GET = route(async (request) => {
  const parsed = querySchema.safeParse(Object.fromEntries(request.nextUrl.searchParams));
  if (!parsed.success) throw new ApiError(400, 'Invalid query');
  const { page, limit, ...where } = parsed.data;
  return { reviews: await getPublishedReviews(where, { take: limit, skip: (page - 1) * limit }) };
});
