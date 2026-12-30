'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Bookmark } from 'lucide-react';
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

  const icon = <Bookmark className={`h-5 w-5 ${saved ? 'fill-primary text-primary' : ''}`} aria-hidden />;

  return (
    <div className="shrink-0">
      {compact ? (
        <button type="button" onClick={toggle} aria-pressed={saved} aria-label={saved ? 'Remove from saved' : 'Save'} className="grid h-11 w-11 place-items-center rounded-full hover:bg-surface-muted">
          {icon}
        </button>
      ) : (
        <Button type="button" variant="secondary" onClick={toggle} aria-pressed={saved} className="w-full gap-2">
          {icon}
          {saved ? 'Saved' : 'Save'}
        </Button>
      )}
      {error && <p role="alert" className="text-xs text-danger mt-1">{error}</p>}
    </div>
  );
}
