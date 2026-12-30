'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { signOut } from 'next-auth/react';
import Button from '@/components/ui/Button';
import { apiRequest } from '@/components/api-client';
import { shrinkImage } from '@/components/shrink-image';

export function EditReview({ reviewId, comment, canAddEvidence }: { reviewId: string; comment: string; canAddEvidence: boolean }) {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(comment);
  const [message, setMessage] = useState('');
  const router = useRouter();

  const run = async <T,>(action: () => Promise<T>, done: string | ((result: T) => string)) => {
    setMessage('');
    try {
      const result = await action();
      setMessage(typeof done === 'function' ? done(result) : done);
      setEditing(false);
      router.refresh();
    } catch (e) {
      setMessage((e as Error).message);
    }
  };

  return (
    <div className={editing ? 'w-full space-y-2' : 'space-y-2'}>
      {editing ? (
        <>
          <textarea value={text} onChange={(e) => setText(e.target.value)} aria-label="Your review" className="w-full h-32 p-3 rounded-xl border border-border bg-surface text-sm" />
          <div className="flex gap-2">
            <Button type="button" size="compact" onClick={() => run(
              () => apiRequest(`/api/reviews/${reviewId}`, 'PATCH', { comment: text }),
              (saved) => (saved.status === 'PUBLISHED' ? 'Saved. Your new version is live.' : 'Saved. It is held for a check before it shows.')
            )}>
              Save new version
            </Button>
            <Button type="button" size="compact" variant="secondary" onClick={() => setEditing(false)}>Cancel</Button>
          </div>
          {canAddEvidence && (
            <label className="block text-xs text-text-muted">
              Add evidence (JPEG or PNG, up to 4 MB)
              <input
                type="file"
                accept="image/jpeg,image/png"
                className="block mt-1"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  run(async () => {
                    const form = new FormData();
                    form.set('file', await shrinkImage(file));
                    await apiRequest(`/api/reviews/${reviewId}/evidence`, 'POST', form);
                  }, 'Evidence added.');
                  e.target.value = '';
                }}
              />
            </label>
          )}
        </>
      ) : (
        <Button type="button" size="compact" variant="secondary" onClick={() => setEditing(true)}>Edit</Button>
      )}
      {message && <p role="status" className="text-sm">{message}</p>}
    </div>
  );
}

export function SignOut() {
  return (
    <Button type="button" variant="secondary" onClick={() => signOut({ callbackUrl: '/' })}>
      Sign out
    </Button>
  );
}

export function DeleteAccount() {
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState('');

  const remove = async () => {
    try {
      await apiRequest('/api/account', 'DELETE');
      await signOut({ callbackUrl: '/' });
    } catch (e) {
      setError((e as Error).message);
    }
  };

  return (
    <div className="space-y-2">
      {confirming ? (
        <>
          <p className="text-sm">Your name, email and saved list will be erased. Published reviews stay under a pseudonym. This cannot be undone.</p>
          <div className="flex gap-2">
            <Button type="button" onClick={remove} className="bg-danger hover:bg-danger/90">Delete my account</Button>
            <Button type="button" variant="secondary" onClick={() => setConfirming(false)}>Keep it</Button>
          </div>
        </>
      ) : (
        <Button type="button" variant="secondary" onClick={() => setConfirming(true)}>Delete account</Button>
      )}
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
    </div>
  );
}
