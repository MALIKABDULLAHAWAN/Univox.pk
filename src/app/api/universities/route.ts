import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { z } from 'zod';

const uniFilterSchema = z.object({
  city: z.string().optional(),
  tier: z.enum(['Budget-friendly', 'Mid-range', 'Premium']).optional(),
  minScore: z.number().min(0).max(100).optional(),
  minReviews: z.number().min(0).optional(),
  budget: z.number().min(0).optional(),
});

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const filters = uniFilterSchema.parse({
      city: searchParams.get('city'),
      tier: searchParams.get('tier'),
      minScore: searchParams.get('minScore') ? parseFloat(searchParams.get('minScore')!) : undefined,
      minReviews: searchParams.get('minReviews') ? parseInt(searchParams.get('minReviews')!) : undefined,
      budget: searchParams.get('budget') ? parseInt(searchParams.get('budget')!) : undefined,
    });

    const where: any = {};

    if (filters.city) where.city = filters.city;
    if (filters.tier) where.budgetTier = filters.tier;
    if (filters.minScore !== undefined) where.score = { gte: filters.minScore };
    if (filters.minReviews !== undefined) where.reviewCount = { gte: filters.minReviews };
    if (filters.budget !== undefined) {
      where.fees = {
        some: {
          amount: { lte: filters.budget },
        },
      };
    }

    const universities = await prisma.university.findMany({
      where,
      include: {
        fees: { take: 1, orderBy: { lastVerified: 'desc' } },
        _count: { select: { reviews: true, savedBy: true } },
      },
      orderBy: { score: 'desc' },
    });

    return NextResponse.json({ universities });
  } catch (error) {
    console.error('Universities API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const json = await request.json();
    const { name, city, province, feeRange } = json;

    const uni = await prisma.university.create({
      data: {
        name,
        slug: name.toLowerCase().replace(/[^a-z0-9]/g, '-'),
        city,
        province,
        feeRange,
      },
    });

    return NextResponse.json({ success: true, university: uni });
  } catch (error) {
    console.error('University creation error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
