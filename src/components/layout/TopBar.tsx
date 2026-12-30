'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';
import { signOut } from 'next-auth/react';
import { apiRequest } from '@/components/api-client';
import ThemeToggle from '@/components/layout/ThemeToggle';
import { readShortlist, writeShortlist } from '@/lib/shortlist';

export default function TopBar() {
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const router = useRouter();

  useEffect(() => {
    fetch(process.env.NEXT_PUBLIC_VERCEL_ENV === 'preview' ? '/demo/session' : '/api/auth/session')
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
        <nav className="hidden items-center gap-6 text-sm font-semibold text-text-muted md:flex">
          <Link href="/universities" className="hover:text-text">Universities</Link>
          <Link href="/rankings" className="hover:text-text">Rankings</Link>
          <Link href="/compare" className="hover:text-text">Compare</Link>
          <Link href="/static/how-verification-works" className="hover:text-text">How it works</Link>
        </nav>
      </div>

      <div className="flex items-center gap-1">
        <Link href="/universities" aria-label="Search universities" className="grid h-11 w-11 place-items-center rounded-full hover:bg-surface-muted">
          <Search className="h-5 w-5" />
        </Link>
        <ThemeToggle />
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
