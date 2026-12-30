'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Bell, Search } from 'lucide-react';
import { signOut } from 'next-auth/react';
import { apiRequest } from '@/components/api-client';
import ThemeToggle from '@/components/layout/ThemeToggle';
import { readShortlist, writeShortlist } from '@/lib/shortlist';

const NAV = [
  ['/universities', 'Universities'],
  ['/rankings', 'Rankings'],
  ['/compare', 'Compare'],
  ['/static/how-verification-works', 'How it works'],
];

export default function TopBar() {
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const [bell, setBell] = useState<{ count: number; href: string | null }>({ count: 0, href: null });
  const router = useRouter();
  const pathname = usePathname();

  // Counted again on every page and after a vote, so the number never lags.
  useEffect(() => {
    if (!signedIn) return;
    const count = () =>
      fetch('/api/notifications')
        .then((r) => (r.ok ? r.json() : null))
        .then((b) => b && setBell(b))
        .catch(() => {});
    count();
    window.addEventListener('univox:notifications', count);
    return () => window.removeEventListener('univox:notifications', count);
  }, [signedIn, pathname]);

  useEffect(() => {
    fetch('/api/auth/session')
      .then((r) => r.json())
      .then(async (s) => {
        setSignedIn(Boolean(s?.user));
        // Whatever was saved on this device before signing in joins the account.
        const slugs = s?.user ? readShortlist() : [];
        if (!slugs.length) return;
        await apiRequest('/api/saved/merge', 'POST', { slugs });
        writeShortlist([]);
        router.refresh();
      })
      .catch(() => setSignedIn((known) => known ?? false));
  }, [router]);

  return (
    <header className="sticky top-0 z-40 flex h-16 items-center justify-between gap-2 border-b border-border bg-surface px-4 lg:px-8">
      <div className="flex items-center gap-8">
        <Link href="/" className="font-display text-2xl font-extrabold tracking-tight">
          univox<span className="ml-0.5 inline-block h-2.5 w-2.5 rounded-full bg-primary" aria-hidden />
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-6 text-sm font-semibold text-text-muted md:flex">
          {NAV.map(([href, label]) => {
            const active = pathname === href || pathname.startsWith(`${href}/`);
            return (
              <Link key={href} href={href} aria-current={active ? 'page' : undefined} className={`inline-flex min-h-11 items-center border-b-2 hover:text-text ${active ? 'border-primary text-text' : 'border-transparent'}`}>
                {label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="flex items-center gap-1">
        <Link href="/universities" aria-label="Search universities" className="grid h-11 w-11 place-items-center rounded-full hover:bg-surface-muted">
          <Search className="h-5 w-5" />
        </Link>
        <ThemeToggle />
        {signedIn && bell.href && (
          <Link href={bell.href} aria-label={bell.count ? `Notifications, ${bell.count} waiting` : 'Notifications'} className="relative grid h-11 w-11 place-items-center rounded-full hover:bg-surface-muted">
            <Bell className="h-5 w-5" />
            {bell.count > 0 && (
              <span aria-hidden className="absolute right-0.5 top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-[11px] font-bold text-on-accent">
                {bell.count > 9 ? '9+' : bell.count}
              </span>
            )}
          </Link>
        )}
        {signedIn === false && (
          <Link href="/auth/signin" className="ml-1 inline-flex h-11 items-center rounded-full bg-primary px-4 text-sm font-bold text-on-primary">
            Sign in
          </Link>
        )}
        {signedIn && (
          <>
            <Link href="/dashboard" className="hidden px-2 text-sm font-semibold md:inline">My account</Link>
            <button type="button" onClick={() => signOut({ callbackUrl: '/' })} className="h-11 px-2 text-sm text-text-muted hover:text-text">
              Sign out
            </button>
          </>
        )}
      </div>
    </header>
  );
}
