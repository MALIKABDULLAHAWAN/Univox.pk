// Preview branch only: shows a page at a 360px phone width.
import { notFound } from 'next/navigation';
import { isDemo } from '@/lib/preview/demo';

export const dynamic = 'force-dynamic';

export default async function PhoneCheck(props: { searchParams: Promise<{ p?: string }> }) {
  if (!isDemo()) notFound();
  const { p = '/' } = await props.searchParams;
  const path = p.startsWith('/') && !p.startsWith('//') ? p : '/';
  return (
    <div className="fixed inset-0 z-50 bg-black">
      <iframe title="360px preview" src={path} width={360} height={780} style={{ border: 0, background: 'white' }} />
    </div>
  );
}
