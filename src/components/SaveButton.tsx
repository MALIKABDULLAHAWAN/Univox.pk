'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Button from '@/components/ui/Button';
import { apiRequest } from '@/components/api-client';
import { readShortlist, withSaved, writeShortlist } from '@/lib/shortlist';

export default function SaveButton({ universityId, slug, initialSaved, signedIn, compact = false }: { universityId: string; slug: string; initialSaved: boolean; signedIn: boolean; compact?: boolean }) {
  const [saved, setSaved] = useState(initialSaved);
  const [error, setError] = useState('');
  const router = useRouter();

  // The browser can bring back an older copy of the page, so trust the device's own list.
  useEffect(() => {
    if (!signedIn) setSaved(readShortlist().includes(slug));
  }, [signedIn, slug]);

  const toggle = async () => {
    const next = !saved;
    setSaved(next);
    setError('');
    if (!signedIn) {
      writeShortlist(withSaved(readShortlist(), slug, next));
      return;
    }
    try {
      await apiRequest('/api/saved', 'POST', { universityId, saved: next });
      router.refresh();
    } catch (e) {
      setSaved(!next);
      setError((e as Error).message);
    }
  };

  return (
    <div className="shrink-0">
      {compact ? (
        <button type="button" onClick={toggle} aria-pressed={saved} className="min-h-11 text-sm font-semibold text-primary underline-offset-4 hover:underline">
          {saved ? 'Saved' : 'Save'}
        </button>
      ) : (
        <Button type="button" variant="secondary" onClick={toggle} aria-pressed={saved} className="w-full">
          {saved ? 'Saved' : 'Save'}
        </Button>
      )}
      {error && <p role="alert" className="text-xs text-danger mt-1">{error}</p>}
    </div>
  );
}
