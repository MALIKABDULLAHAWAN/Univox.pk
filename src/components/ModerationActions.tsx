'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Button from '@/components/ui/Button';
import { apiRequest } from '@/components/api-client';

function useDecision() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();
  const decide = async (url: string, body: unknown) => {
    setBusy(true);
    setError('');
    try {
      await apiRequest(url, 'POST', body);
      router.refresh();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return { busy, error, decide };
}

export function ReviewDecision({ reviewId, hash, canApprove }: { reviewId: string; hash: string; canApprove: boolean }) {
  const [reason, setReason] = useState('');
  const { busy, error, decide } = useDecision();
  const act = (action: string) => decide(`/api/moderation/reviews/${reviewId}`, { action, hash, reason: reason || undefined });

  return (
    <div className="space-y-2">
      <input value={reason} onChange={(e) => setReason(e.target.value)} aria-label="Reason" placeholder="Reason (needed to remove or ask for evidence)" className="w-full h-11 px-3 rounded-[12px] border border-border bg-surface text-sm" />
      <div className="flex flex-wrap gap-2">
        <Button type="button" disabled={busy || !canApprove} onClick={() => act('approve')}>Approve</Button>
        <Button type="button" variant="secondary" disabled={busy} onClick={() => act('request-evidence')}>Ask for evidence</Button>
        <Button type="button" variant="secondary" disabled={busy} onClick={() => act('remove')} className="text-danger">Remove</Button>
      </div>
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
    </div>
  );
}

export function AffiliationDecision({ affiliationId }: { affiliationId: string }) {
  const { busy, error, decide } = useDecision();
  const act = (action: string) => decide(`/api/moderation/affiliations/${affiliationId}`, { action });
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button type="button" disabled={busy} onClick={() => act('approve')}>Verify</Button>
      <Button type="button" variant="secondary" disabled={busy} onClick={() => act('reject')}>Reject</Button>
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
    </div>
  );
}
