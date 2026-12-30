'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Bookmark, Home, Plus, Trophy, User } from 'lucide-react';
import { cn } from '@/lib/utils';

const TABS = [
  { name: 'Home', href: '/', icon: Home },
  { name: 'Ranks', href: '/rankings', icon: Trophy },
  { name: 'Review', href: '/review/new', icon: Plus, post: true },
  { name: 'Saved', href: '/saved', icon: Bookmark },
  { name: 'Me', href: '/dashboard', icon: User },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Bottom" className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-border bg-surface pb-[env(safe-area-inset-bottom)] md:hidden">
      {TABS.map(({ name, href, icon: Icon, post }) => {
        const active = pathname === href;
        return (
          <Link
            key={name}
            href={href}
            aria-current={active ? 'page' : undefined}
            className={cn('flex h-[68px] flex-col items-center justify-center gap-1 text-[11px] font-semibold', active || post ? 'text-text' : 'text-text-muted')}
          >
            {post ? (
              <span className="grid h-9 w-14 place-items-center rounded-2xl bg-accent text-on-accent">
                <Icon className="h-6 w-6" strokeWidth={3} />
              </span>
            ) : (
              <span className={cn('grid h-9 w-14 place-items-center rounded-2xl', active && 'bg-primary-soft text-primary')}>
                <Icon className="h-6 w-6" strokeWidth={active ? 2.5 : 2} />
              </span>
            )}
            {name}
          </Link>
        );
      })}
    </nav>
  );
}
