import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { z } from 'zod';
import { createHash } from 'crypto';

const reviewSchema = z.object({
  universityId: z.string(),
  program: z.string(),
  enrollmentYear: z.string().length(4),
  ratings: z.object({
    overall: z.number().min(1).max(5),
    curriculum: z.number().min(1).max(5).optional(),
    facilities: z.number().min(1).max(5).optional(),
    teaching: z.number().min(1).max(5).optional(),
    affordability: z.number().min(1).max(5).optional(),
  }),
  comment: z.string().min(50),
  isAnonymous: z.boolean().default(true),
});

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const json = await request.json();
    const parsed = reviewSchema.safeParse(json);
    
    if (!parsed.success) {
      return NextResponse.json({ error: 'Validation failed', details: parsed.error.format() }, { status: 400 });
    }

    const { universityId, program, enrollmentYear, ratings, comment, isAnonymous } = parsed.data;

    // Verify university exists
    const university = await prisma.university.findUnique({
      where: { id: universityId },
    });

    if (!university) {
      return NextResponse.json({ error: 'University not found' }, { status: 404 });
    }

    // Generate SHA-256 hash for tamper evidence
    const reviewData = JSON.stringify({ 
      userId: session.user.id,
      universityId,
      program,
      enrollmentYear,
      ratings,
      comment,
      isAnonymous,
    });
    const hash = createHash('sha256').update(reviewData).digest('hex');

    const review = await prisma.review.create({
      data: {
        userId: session.user.id,
        universityId,
        program,
        enrollmentYear: parseInt(enrollmentYear),
        overallRating: ratings.overall,
        curriculum: ratings.curriculum,
        facilities: ratings.facilities,
        teaching: ratings.teaching,
        affordability: ratings.affordability,
        comment,
        isAnonymous,
        hash,
      },
      include: {
        user: { select: { id: true, name: true, image: true } },
        university: { select: { id: true, name: true } },
      },
    });

    return NextResponse.json({ success: true, reviewId: review.id });
  } catch (error) {
    console.error('Review creation error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const universityId = searchParams.get('universityId');
    const departmentId = searchParams.get('departmentId');
    const page = parseInt(searchParams.get('page') ?? '1');
    const limit = parseInt(searchParams.get('limit') ?? '10');
    const status = searchParams.get('status') as 'PENDING' | 'PUBLISHED' | 'FLAGGED' | undefined;

    const reviews = await prisma.review.findMany({
      where: {
        ...(universityId && { universityId }),
        ...(departmentId && { departmentId }),
        ...(status && { status }),
      },
      include: {
        user: { select: { id: true, name: true, image: true } },
        university: { select: { id: true, name: true } },
        department: { select: { id: true, name: true } },
        _count: { select: { confirmations: true, flags: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return NextResponse.json({ reviews });
  } catch (error) {
    console.error('Review fetch error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
