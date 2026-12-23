'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Bookmark } from 'lucide-react';
import Button from '@/components/ui/Button';
import { apiRequest } from '@/components/api-client';

export default function SaveButton({ universityId, initialSaved, signedIn }: { universityId: string; initialSaved: boolean; signedIn: boolean }) {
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

  return (
    <div>
      <Button type="button" variant="secondary" onClick={toggle} aria-pressed={saved}>
        <Bookmark className={`w-4 h-4 mr-2 ${saved ? 'fill-primary text-primary' : ''}`} />
        {saved ? 'Saved' : 'Save'}
      </Button>
      {error && <p role="alert" className="text-xs text-red-600 mt-1">{error}</p>}
    </div>
  );
}
