'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Bookmark, Home, Plus, Trophy, User } from 'lucide-react';
import { cn } from '@/lib/utils';

const TABS = [
  { name: 'Home', href: '/', icon: Home },
  { name: 'Ranks', href: '/rankings', icon: Trophy },
  { name: 'Review', href: '/review/new', icon: Plus },
  { name: 'Saved', href: '/saved', icon: Bookmark },
  { name: 'Me', href: '/dashboard', icon: User },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Bottom" className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-border bg-surface pb-[env(safe-area-inset-bottom)] md:hidden">
      {TABS.map(({ name, href, icon: Icon }) => {
        const active = pathname === href;
        return (
          <Link
            key={name}
            href={href}
            aria-current={active ? 'page' : undefined}
            className={cn('flex h-16 flex-col items-center justify-center gap-1 border-t-2 text-xs', active ? 'border-primary font-semibold text-primary' : 'border-transparent text-text-muted')}
          >
            <Icon className="h-5 w-5" aria-hidden />
            {name}
          </Link>
        );
      })}
    </nav>
  );
}
