'use client';

import { useState } from 'react';
import Button from '@/components/ui/Button';
import { apiRequest } from '@/components/api-client';

/** A button, not an automatic call, so mail scanners that open links change nothing. */
export default function ConfirmEmail({ token }: { token: string }) {
  const [state, setState] = useState<'idle' | 'done'>('idle');
  const [error, setError] = useState('');

  const confirm = async () => {
    setError('');
    try {
      await apiRequest('/api/verification/confirm', 'POST', { token });
      setState('done');
    } catch (e) {
      setError((e as Error).message);
    }
  };

  if (state === 'done') {
    return (
      <div className="space-y-4">
        <p role="status">You are verified.</p>
        <Button href="/review/new">Write a review</Button>
      </div>
    );
  }
  return (
    <div className="space-y-3">
      <Button type="button" onClick={confirm}>Confirm I study here</Button>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
