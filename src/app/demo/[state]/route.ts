// Preview branch only: switches between the signed-out and signed-in screens.
import { NextRequest, NextResponse } from 'next/server';
import { isDemo } from '@/lib/preview/demo';

export async function GET(request: NextRequest, { params }: { params: Promise<{ state: string }> }) {
  if (!isDemo()) return new NextResponse(null, { status: 404 });
  const { state } = await params;
  if (state === 'session') return NextResponse.json(['in', 'card'].includes(request.cookies.get('demo')?.value ?? '') ? { user: { id: 'preview' } } : {});
  const p = request.nextUrl.searchParams.get('p') ?? '/';
  const response = NextResponse.redirect(new URL(p.startsWith('/') && !p.startsWith('//') ? p : '/', request.url));
  response.cookies.set('demo', state, { path: '/' });
  return response;
}
