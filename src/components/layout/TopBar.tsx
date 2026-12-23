'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Search } from 'lucide-react';
import { signOut } from 'next-auth/react';

export default function TopBar() {
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    fetch('/api/auth/session')
      .then((r) => r.json())
      .then((s) => setSignedIn(Boolean(s?.user)))
      .catch(() => setSignedIn(false));
  }, [pathname]);

  return (
    <header className="sticky top-0 z-40 bg-surface/80 backdrop-blur-md border-b border-border h-16 flex items-center justify-between px-4 lg:px-8">
      <div className="flex items-center gap-6">
        <Link href="/" className="font-serif text-2xl font-bold tracking-tight">
          UniVox<span className="text-primary">.pk</span>
        </Link>
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-text-muted">
          <Link href="/universities" className="hover:text-text transition-colors">Universities</Link>
          <Link href="/rankings" className="hover:text-text transition-colors">Rankings</Link>
          <Link href="/compare" className="hover:text-text transition-colors">Compare</Link>
          <Link href="/static/how-verification-works" className="hover:text-text transition-colors">How it works</Link>
        </nav>
      </div>

      <div className="flex items-center gap-3">
        <Link href="/universities" aria-label="Search universities" className="md:hidden p-3 rounded-full hover:bg-surface-muted">
          <Search className="w-5 h-5" />
        </Link>
        {signedIn === false && (
          <Link href="/auth/signin" className="inline-flex items-center justify-center h-11 px-4 rounded-full bg-primary text-white text-sm font-medium hover:bg-primary/90">
            Sign In
          </Link>
        )}
        {signedIn && (
          <>
            <Link href="/dashboard" className="hidden md:inline text-sm font-medium">My account</Link>
            <button type="button" onClick={() => signOut({ callbackUrl: '/' })} className="h-11 px-3 text-sm text-text-muted hover:text-text">
              Sign out
            </button>
          </>
        )}
      </div>
    </header>
  );
}
