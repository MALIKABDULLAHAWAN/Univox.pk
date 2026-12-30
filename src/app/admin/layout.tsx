import type { Metadata } from 'next';
import Link from 'next/link';
import { requireAdminPage } from '@/lib/session';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { robots: { index: false, follow: false } };

const PAGES = [
  ['/admin', 'Overview'],
  ['/admin/reviews', 'Reviews'],
  ['/admin/takedowns', 'Removal requests'],
  ['/admin/cards', 'Card checks'],
  ['/admin/courses', 'Added by students'],
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdminPage();
  return (
    <div className="mx-auto max-w-[960px] space-y-6 px-4 py-6 lg:px-8">
      <nav aria-label="Admin" className="flex flex-wrap gap-2">
        {PAGES.map(([href, label]) => (
          <Link key={href} href={href} prefetch={false} className="inline-flex min-h-11 items-center rounded-full border border-border px-4 text-sm font-bold hover:border-primary">
            {label}
          </Link>
        ))}
      </nav>
      {children}
    </div>
  );
}
