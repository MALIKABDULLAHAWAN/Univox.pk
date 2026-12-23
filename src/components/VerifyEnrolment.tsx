'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Button from '@/components/ui/Button';
import { apiRequest } from '@/components/api-client';
import { shrinkImage } from '@/components/shrink-image';

export default function VerifyEnrolment({ universityId, emailEligible }: { universityId: string; emailEligible: boolean }) {
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  const submit = async (form: FormData) => {
    setBusy(true);
    setMessage('');
    form.set('universityId', universityId);
    try {
      const file = form.get('file');
      if (file instanceof File && file.size) form.set('file', await shrinkImage(file));
      const result = await apiRequest('/api/verification', 'POST', form);
      setMessage(
        result.status === 'EMAIL_SENT'
          ? 'Check your inbox for the verification link. It lasts 24 hours.'
          : 'Sent. A moderator will check it and then you can write your review.'
      );
      router.refresh();
    } catch (e) {
      setMessage((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      {emailEligible && (
        <Button
          type="button"
          disabled={busy}
          onClick={() => {
            const form = new FormData();
            form.set('method', 'EMAIL');
            submit(form);
          }}
        >
          Email me a verification link
        </Button>
      )}
      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          submit(new FormData(e.currentTarget));
        }}
      >
        <input type="hidden" name="method" value="MODERATOR" />
        <p className="text-sm font-medium">Or have a moderator check your student card or fee voucher</p>
        <input name="note" required minLength={5} aria-label="Department and program" placeholder="Department and program" className="field" />
        <input name="file" type="file" required accept="image/jpeg,image/png" aria-label="Photo of card or voucher" className="block w-full text-sm file:mr-3 file:min-h-11 file:rounded-full file:border-0 file:bg-primary-soft file:px-4 file:font-bold file:text-primary" />
        <p className="text-xs text-text-muted">JPEG or PNG up to 4 MB. Deleted once a moderator has decided.</p>
        <Button type="submit" variant="secondary" disabled={busy}>Send for checking</Button>
      </form>
      {message && <p role="status" className="text-sm">{message}</p>}
    </div>
  );
}
