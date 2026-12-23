'use client';

import { Moon, Sun } from 'lucide-react';

export default function ThemeToggle() {
  const toggle = () => {
    const root = document.documentElement;
    const dark = root.dataset.theme
      ? root.dataset.theme === 'dark'
      : window.matchMedia('(prefers-color-scheme: dark)').matches;
    const next = dark ? 'light' : 'dark';
    root.dataset.theme = next;
    try {
      localStorage.setItem('theme', next);
    } catch {
      // Private browsing: the choice lasts until the page closes.
    }
  };

  return (
    <button type="button" onClick={toggle} aria-label="Switch between light and dark" className="grid h-11 w-11 place-items-center rounded-full hover:bg-surface-muted">
      {/* Both icons render; the theme decides which one shows. */}
      <Moon className="theme-moon h-5 w-5" aria-hidden />
      <Sun className="theme-sun h-5 w-5" aria-hidden />
    </button>
  );
}
