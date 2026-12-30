'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Button from '@/components/ui/Button';
import TextInput from '@/components/ui/TextInput';
import { apiRequest } from '@/components/api-client';
import { passwordProblems } from '@/lib/password';

function Frame({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="card mx-4 my-8 max-w-md space-y-4 p-6 sm:mx-auto">
      <h1 className="font-display text-2xl font-extrabold">{title}</h1>
      {children}
      <p className="text-center text-sm">
        <Link href="/auth/signin" className="inline-flex min-h-11 items-center font-bold text-primary">Back to sign in</Link>
      </p>
    </div>
  );
}

function useSubmit(url: string) {
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  const submit = async (body: object) => {
    setBusy(true);
    setError('');
    try {
      await apiRequest(url, 'POST', body);
      setDone(true);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const problem = error && <p role="alert" className="rounded-2xl border border-danger p-3 text-sm text-danger">{error}</p>;
  return { busy, done, submit, problem };
}

export function ForgotPassword() {
  const [email, setEmail] = useState('');
  const { busy, done, submit, problem } = useSubmit('/api/auth/forgot');

  return (
    <Frame title="Forgot password">
      {done ? (
        <p role="status" className="text-sm">If that email has an account, a link is on its way. Check spam too.</p>
      ) : (
        <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); submit({ email }); }}>
          {problem}
          <TextInput label="Email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <Button type="submit" size="large" className="w-full" disabled={busy}>{busy ? 'Sending…' : 'Email me a link'}</Button>
        </form>
      )}
    </Frame>
  );
}

export function ResetPassword() {
  const [token, setToken] = useState('');
  const [password, setPassword] = useState('');
  const { busy, done, submit, problem } = useSubmit('/api/auth/reset');
  const problems = passwordProblems(password);

  useEffect(() => setToken(window.location.hash.slice(1)), []);

  return (
    <Frame title="New password">
      {done ? (
        <p role="status" className="text-sm">Password changed. You can sign in with it now.</p>
      ) : (
        <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); submit({ token, password }); }}>
          {problem}
          <TextInput label="New password" type="password" required autoComplete="new-password" helperText={password && problems.length ? `Needs: ${problems.join(', ')}` : 'At least 8 characters with a number.'} value={password} onChange={(e) => setPassword(e.target.value)} />
          <Button type="submit" size="large" className="w-full" disabled={busy || !token || problems.length > 0}>Save password</Button>
          <Link href="/auth/forgot" className="flex min-h-11 items-center justify-center text-sm font-bold text-primary">Send a new link</Link>
        </form>
      )}
    </Frame>
  );
}
