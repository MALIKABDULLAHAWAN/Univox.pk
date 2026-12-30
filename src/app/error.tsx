'use client';

import Button from '@/components/ui/Button';

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
      <h1 className="text-2xl font-display font-extrabold">This page could not load</h1>
      <p className="text-sm text-text-muted">Check your connection and try again.</p>
      <Button type="button" onClick={reset}>Try again</Button>
    </div>
  );
}
