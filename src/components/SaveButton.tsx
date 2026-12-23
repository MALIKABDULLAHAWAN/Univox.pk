'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Bookmark } from 'lucide-react';
import Button from '@/components/ui/Button';
import { apiRequest } from '@/components/api-client';

export default function SaveButton({ universityId, initialSaved, signedIn, compact = false }: { universityId: string; initialSaved: boolean; signedIn: boolean; compact?: boolean }) {
  const [saved, setSaved] = useState(initialSaved);
  const [error, setError] = useState('');
  const router = useRouter();

  const toggle = async () => {
    if (!signedIn) return router.push('/auth/signin');
    const next = !saved;
    setSaved(next);
    setError('');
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
        <Button type="button" variant="secondary" onClick={toggle} aria-pressed={saved} className="gap-2">
          {icon}
          {saved ? 'Saved' : 'Save'}
        </Button>
      )}
      {error && <p role="alert" className="text-xs text-danger mt-1">{error}</p>}
    </div>
  );
}
