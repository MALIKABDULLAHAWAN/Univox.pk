import type { Metadata } from 'next';
import AdminNav from '@/components/AdminNav';
import { requireAdminPage } from '@/lib/session';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { robots: { index: false, follow: false } };

const PAGES = [
  ['/admin', 'Overview'],
  ['/admin/reviews', 'Reviews'],
  ['/admin/takedowns', 'Removal requests'],
  ['/admin/cards', 'Card checks'],
  ['/admin/courses', 'Added by students'],
] as const;

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdminPage();
  return (
    <div className="mx-auto max-w-[960px] space-y-6 px-4 py-6 lg:px-8">
      <AdminNav pages={PAGES} />
      {children}
    </div>
  );
}
