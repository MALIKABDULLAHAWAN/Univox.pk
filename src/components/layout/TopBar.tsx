import Link from 'next/link';
import { Search, Bell } from 'lucide-react';

export default function TopBar() {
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
        </nav>
      </div>

      <div className="flex items-center gap-3">
        <button aria-label="Search" className="md:hidden p-2 rounded-full hover:bg-surface-muted transition-colors">
          <Search className="w-5 h-5" />
        </button>
        <button aria-label="Notifications" className="p-2 rounded-full hover:bg-surface-muted transition-colors">
          <Bell className="w-5 h-5" />
        </button>
        <Link 
          href="/auth/signin" 
          className="hidden md:inline-flex items-center justify-center h-9 px-4 rounded-full bg-primary text-white text-sm font-medium hover:bg-primary/90 transition-colors"
        >
          Sign In
        </Link>
      </div>
    </header>
  );
}
