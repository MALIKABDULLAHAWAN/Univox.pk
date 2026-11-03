'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Award, Plus, Bookmark, User } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function BottomNav() {
  const pathname = usePathname();

  const tabs = [
    { name: 'Home', href: '/', icon: Home },
    { name: 'Ranks', href: '/rankings', icon: Award },
    { name: 'Review', href: '/review/new', icon: Plus, isAction: true },
    { name: 'Saved', href: '/saved', icon: Bookmark },
    { name: 'Me', href: '/dashboard', icon: User },
  ];

  return (
    <nav aria-label="Bottom Navigation" className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-surface border-t border-border h-16 px-4 flex items-center justify-around">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = pathname === tab.href;

        if (tab.isAction) {
          return (
            <Link
              key={tab.name}
              href={tab.href}
              aria-label={tab.name}
              className="w-12 h-12 rounded-full bg-accent text-white flex items-center justify-center shadow-lg hover:scale-105 transition-transform -mt-4"
            >
              <Icon className="w-6 h-6" />
            </Link>
          );
        }

        return (
          <Link
            key={tab.name}
            href={tab.href}
            className={cn(
              'flex flex-col items-center justify-center w-12 h-full gap-1 text-xs font-medium transition-colors',
              isActive ? 'text-primary' : 'text-text-muted hover:text-text'
            )}
          >
            <Icon className="w-5 h-5" />
            <span>{tab.name}</span>
          </Link>
        );
      })}
    </nav>
  );
}
