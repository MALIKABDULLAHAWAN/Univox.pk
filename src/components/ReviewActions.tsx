'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Flag, ThumbsUp } from 'lucide-react';
import { apiRequest } from '@/components/api-client';

const REASONS = [
  ['SPAM', 'Spam'],
  ['ABUSE', 'Abusive'],
  ['FALSE_INFO', 'False information'],
  ['PERSONAL_ATTACK', 'Personal attack'],
  ['OTHER', 'Something else'],
];

export default function ReviewActions({ reviewId, confirmations }: { reviewId: string; confirmations: number }) {
  const [message, setMessage] = useState('');
  const [flagging, setFlagging] = useState(false);
  const router = useRouter();

  const send = async (path: string, body: unknown, done: string) => {
    setMessage('');
    try {
      await apiRequest(`/api/reviews/${reviewId}/${path}`, 'POST', body);
      setMessage(done);
      setFlagging(false);
      router.refresh();
    } catch (e) {
      setMessage((e as Error).message);
    }
  };

  return (
    <div className="space-y-2 border-t border-border pt-1 text-sm font-semibold text-text-muted">
      <div className="flex items-center justify-between">
        <button type="button" onClick={() => send('confirm', {}, 'Confirmed. Thank you.')} className="flex min-h-11 items-center gap-1.5 rounded-full hover:text-primary">
          <ThumbsUp className="h-5 w-5" aria-hidden />
          Confirm ({confirmations})
        </button>
        <button type="button" onClick={() => setFlagging(!flagging)} aria-expanded={flagging} className="flex min-h-11 items-center gap-1.5 hover:text-danger">
          <Flag className="h-5 w-5" aria-hidden />
          Flag
        </button>
      </div>
      {flagging && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Why are you flagging this review?">
          {REASONS.map(([reason, label]) => (
            <button key={reason} type="button" onClick={() => send('flag', { reason }, 'Sent to the moderators.')} className="px-3 min-h-11 rounded-full border border-border hover:border-primary">
              {label}
            </button>
          ))}
        </div>
      )}
      {message && <p role="status" className="text-text">{message}</p>}
    </div>
  );
}
