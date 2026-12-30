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

type Status = 'PENDING' | 'PUBLISHED' | 'REJECTED' | 'FLAGGED';
const APPROVE: Record<Status, string> = { PENDING: 'Publish', PUBLISHED: 'Keep', FLAGGED: 'Put back', REJECTED: 'Restore' };

export function ReviewDecision({ reviewId, hash, status, canApprove }: { reviewId: string; hash: string; status: Status; canApprove: boolean }) {
  const [reason, setReason] = useState('');
  const { busy, error, decide } = useDecision();
  const act = (action: string) => decide(`/api/moderation/reviews/${reviewId}`, { action, hash, reason: reason || undefined });

  return (
    <div className="space-y-2">
      <input value={reason} onChange={(e) => setReason(e.target.value)} aria-label="Reason" placeholder="Reason the author will see (needed to hide or remove)" className="w-full h-11 px-3 rounded-[12px] border border-border bg-surface text-sm" />
      <div className="flex flex-wrap gap-2">
        <Button type="button" disabled={busy || !canApprove} onClick={() => act('approve')}>{APPROVE[status]}</Button>
        {status !== 'REJECTED' && (
          <>
            <Button type="button" variant="secondary" disabled={busy} onClick={() => act('request-evidence')}>Hide and ask for evidence</Button>
            <Button type="button" variant="secondary" disabled={busy} onClick={() => act('remove')} className="text-danger">Remove</Button>
          </>
        )}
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

export function TakedownDecision({ takedownId, handled }: { takedownId: string; handled: boolean }) {
  const { busy, error, decide } = useDecision();
  return (
    <div className="space-y-1">
      <Button type="button" variant="secondary" disabled={busy} onClick={() => decide(`/api/admin/takedowns/${takedownId}`, { handled: !handled })}>
        {handled ? 'Reopen' : 'Mark as handled'}
      </Button>
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
    </div>
  );
}
