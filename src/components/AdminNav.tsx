'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function AdminNav({ pages }: { pages: readonly (readonly [string, string])[] }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Admin" className="flex flex-wrap gap-2">
      {pages.map(([href, label]) => {
        const active = pathname === href;
        return (
          <Link key={href} href={href} prefetch={false} aria-current={active ? 'page' : undefined} className={`inline-flex min-h-11 items-center rounded-md border px-4 text-sm font-semibold ${active ? 'border-primary bg-primary text-on-primary' : 'border-border hover:border-primary'}`}>
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
