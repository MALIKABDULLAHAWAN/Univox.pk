'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Button from '@/components/ui/Button';
import { apiRequest } from '@/components/api-client';
import { shrinkImage } from '@/components/shrink-image';

export default function VerifyEnrolment({
  universityId,
  emailDomains,
  codePending,
}: {
  universityId: string;
  /** Empty when no email can be sent, which hides the email option. */
  emailDomains: string[];
  /** A code is already on its way, for someone who reloaded after reading their mail. */
  codePending: boolean;
}) {
  const [message, setMessage] = useState('');
  /** Which form was last used, so its answer shows beside it. */
  const [from, setFrom] = useState<'email' | 'card'>('email');
  const [busy, setBusy] = useState(false);
  const [email, setEmail] = useState('');
  const [entering, setEntering] = useState(codePending);
  const [wantsCard, setWantsCard] = useState(false);
  const router = useRouter();

  const run = async (form: 'email' | 'card', action: () => Promise<void>) => {
    setFrom(form);
    setBusy(true);
    setMessage('');
    try {
      await action();
    } catch (e) {
      const { message } = e as Error;
      setMessage(message);
      // The server points to the card when no code can be sent.
      if (/student card/i.test(message)) setWantsCard(true);
    } finally {
      setBusy(false);
    }
  };

  const sendCode = () =>
    run('email', async () => {
      const result = await apiRequest('/api/verification/code', 'POST', { universityId, email });
      if (result.status === 'SENT') {
        setEntering(true);
        setMessage('Code sent. Look in your university inbox and spam folder.');
      } else if (result.status === 'VERIFIED') router.refresh();
      else throw new Error('The code was not sent. Please reload the page and try again.');
    });

  const confirm = (form: FormData) =>
    run('email', async () => {
      await apiRequest('/api/verification/confirm', 'POST', { universityId, code: String(form.get('code')) });
      setMessage('You are verified.');
      router.refresh();
    });

  const sendCard = (form: FormData) =>
    run('card', async () => {
      form.set('universityId', universityId);
      const file = form.get('file');
      if (file instanceof File && file.size) form.set('file', await shrinkImage(file));
      await apiRequest('/api/verification', 'POST', form);
      setMessage('Sent. We will check it, and you can write your review now.');
      router.refresh();
    });

  // Someone has to look at every card, so the code comes first and the card is for those who cannot use it.
  const offerCard = emailDomains.length === 0 || wantsCard;

  const answer = (form: 'email' | 'card') =>
    message && from === form ? (
      <p role="status" className="rounded-md bg-primary-soft px-4 py-3 text-sm font-semibold">{message}</p>
    ) : null;

  return (
    <div className="space-y-6">
      {emailDomains.length > 0 &&
        (entering ? (
          <form
            key="code"
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              confirm(new FormData(e.currentTarget));
            }}
          >
            <label htmlFor="code" className="block text-sm font-medium">Enter the 6-digit code we emailed you</label>
            <input id="code" name="code" required inputMode="numeric" autoComplete="one-time-code" pattern="[0-9 ]{6,7}" maxLength={7} className="field tracking-[0.4em]" />
            <p className="text-xs text-text-muted">It works for 10 minutes.</p>
            <div className="flex flex-wrap items-center gap-3">
              <Button type="submit" disabled={busy}>Verify</Button>
              <button
                type="button"
                className="min-h-11 px-2 text-sm font-semibold text-primary"
                onClick={() => {
                  setEntering(false);
                  setMessage('');
                }}
              >
                Send a new code
              </button>
            </div>
            {answer('email')}
          </form>
        ) : (
          <form
            key="email"
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              sendCode();
            }}
          >
            <label htmlFor="university-email" className="block text-sm font-medium">Get a code at your university email</label>
            <input id="university-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder={`you@${emailDomains[0]}`} autoComplete="email" className="field" />
            <p className="text-xs text-text-muted">
              Accepted: {emailDomains.map((d) => `@${d}`).join(', ')}. Our database does not keep the address itself.
            </p>
            <Button type="submit" disabled={busy}>{busy && from === 'email' ? 'Sending…' : 'Email me a code'}</Button>
            {answer('email')}
          </form>
        ))}
      {!offerCard && (
        <button type="button" className="min-h-11 text-left text-sm font-semibold text-primary" onClick={() => setWantsCard(true)}>
          No university email? Send your student card instead
        </button>
      )}
      {offerCard && (
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            sendCard(new FormData(e.currentTarget));
          }}
        >
          <p className="text-sm font-medium">
            {emailDomains.length > 0 ? 'Or have' : 'Have'} us check your student card or fee voucher
          </p>
          <input name="note" required minLength={5} aria-label="Department and program" placeholder="Department and program" className="field" />
          <input name="file" type="file" required accept="image/jpeg,image/png" aria-label="Photo of card or voucher" className="block w-full text-sm file:mr-3 file:min-h-11 file:rounded-md file:border-0 file:bg-primary-soft file:px-4 file:font-semibold file:text-primary" />
          <p className="text-xs text-text-muted">JPEG or PNG up to 4 MB. Deleted once it has been checked.</p>
          <Button type="submit" variant="secondary" disabled={busy}>Send for checking</Button>
          {answer('card')}
        </form>
      )}
    </div>
  );
}
