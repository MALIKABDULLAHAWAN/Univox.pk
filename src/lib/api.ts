import { NextRequest, NextResponse } from 'next/server';
import { canWriteIn } from '@/lib/contribution-rules';
import { allowRequest } from '@/lib/limiter';
import { getCurrentUser, isAdmin } from '@/lib/session';

export class ApiError extends Error {
  constructor(public status: number, message: string, public details?: unknown) {
    super(message);
  }
}

const WRITES_PER_MINUTE = 30;
/** A 4 MB image plus form fields. */
const MAX_BODY_BYTES = 4.5 * 1024 * 1024;

/** Wraps a route so expected failures become JSON errors and the rest are logged. */
export function route<C>(handler: (request: NextRequest, context: C) => Promise<unknown>) {
  return async (request: NextRequest, context: C) => {
    try {
      if (request.method !== 'GET') await guardWrite(request);
      const result = await handler(request, context);
      return result instanceof NextResponse ? result : NextResponse.json(result ?? { success: true });
    } catch (error) {
      if (error instanceof ApiError) {
        return NextResponse.json({ error: error.message, details: error.details }, { status: error.status });
      }
      console.error(`${request.method} ${request.nextUrl.pathname} failed:`, error);
      return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 500 });
    }
  };
}

async function guardWrite(request: NextRequest) {
  const origin = request.headers.get('origin');
  if (origin && new URL(origin).host !== request.headers.get('host')) {
    throw new ApiError(403, 'Cross-site requests are not allowed');
  }
  if (Number(request.headers.get('content-length') ?? 0) > MAX_BODY_BYTES) throw new ApiError(413, 'That upload is too large');
  if (!(await allowRequest('write', clientKey(request), WRITES_PER_MINUTE, 60 * 1000))) throw new ApiError(429, 'Too many requests. Try again in a minute.');
}

/** Behind a proxy that sets x-forwarded-for (Vercel does). */
export function clientKey(request: NextRequest) {
  return request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'local';
}

export async function readJson<T>(
  request: NextRequest,
  schema: { safeParse(value: unknown): { success: true; data: T } | { success: false; error: { flatten(): unknown } } }
): Promise<T> {
  const body = await request.json().catch(() => {
    throw new ApiError(400, 'Invalid JSON');
  });
  const parsed = schema.safeParse(body);
  if (!parsed.success) throw new ApiError(400, 'Please check the form and try again', parsed.error.flatten());
  return parsed.data;
}

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) throw new ApiError(401, 'Please sign in');
  return user;
}

export async function requireAdmin() {
  const user = await requireUser();
  // "Not found", so the admin routes do not announce themselves.
  if (!isAdmin(user)) throw new ApiError(404, 'Not found');
  return user;
}

export async function requireVerified(userId: string, universityId: string) {
  const { prisma } = await import('@/lib/prisma');
  const affiliation = await prisma.affiliation.findUnique({
    where: { userId_universityId: { userId, universityId } },
  });
  if (affiliation?.status !== 'VERIFIED') {
    throw new ApiError(403, 'Verify that you study at this university first');
  }
}

/**
 * Writing is open to verified students and to those whose card is waiting to be
 * checked. Says which, because only a verified author's review can be published.
 */
export async function requireReviewer(userId: string, universityId: string) {
  const { prisma } = await import('@/lib/prisma');
  const affiliation = await prisma.affiliation.findUnique({
    where: { userId_universityId: { userId, universityId } },
  });
  if (affiliation?.status === 'VERIFIED') return { verified: true };
  if (affiliation?.status === 'PENDING' && affiliation.method === 'MODERATOR') return { verified: false };
  throw new ApiError(403, 'Show that you study at this university first');
}

/** Reviews and votes about a department come only from its own students. University-wide ones are open. */
export function requireOwnDepartment(user: { departmentId: string | null }, departmentId: string | null) {
  if (canWriteIn(user.departmentId, departmentId)) return;
  throw new ApiError(
    403,
    user.departmentId ? 'You can only write about your own department' : 'Choose your department in Settings first'
  );
}

export function isDuplicate(error: unknown) {
  return typeof error === 'object' && error !== null && (error as { code?: string }).code === 'P2002';
}
