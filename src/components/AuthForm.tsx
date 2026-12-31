'use client';

import { useState } from 'react';
import Link from 'next/link';
import { signIn } from 'next-auth/react';
import Button from '@/components/ui/Button';
import TextInput from '@/components/ui/TextInput';
import { apiRequest } from '@/components/api-client';
import { passwordProblems } from '@/lib/password';

export default function AuthForm({ mode, callbackUrl, google, initialError }: { mode: 'signin' | 'signup'; callbackUrl: string; google: boolean; initialError?: boolean }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(initialError ? 'Sign-in did not work. Please try again.' : '');
  const [busy, setBusy] = useState(false);
  const signup = mode === 'signup';

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (signup) await apiRequest('/api/auth/register', 'POST', { name, email, password });
      const result = await signIn('credentials', { email, password, redirect: false });
      if (!result?.ok) throw new Error('Invalid email or password');
      window.location.assign(callbackUrl);
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  };

  const back = `?callbackUrl=${encodeURIComponent(callbackUrl)}`;
  const reviewing = callbackUrl.startsWith('/review/new');
  const tab = (active: boolean) => `flex min-h-11 items-center justify-center rounded-full text-sm font-bold ${active ? 'bg-surface text-text shadow-sm' : 'text-text-muted'}`;

  return (
    <div className="card mx-4 my-8 max-w-md space-y-5 p-6 sm:mx-auto">
      <nav aria-label="Account" className="grid grid-cols-2 rounded-full bg-surface-muted p-1">
        <Link href={`/auth/signup${back}`} replace aria-current={signup ? 'page' : undefined} className={tab(signup)}>I&apos;m new</Link>
        <Link href={`/auth/signin${back}`} replace aria-current={signup ? undefined : 'page'} className={tab(!signup)}>Sign in</Link>
      </nav>
      <div>
        <h1 className="font-display text-2xl font-extrabold">{signup ? 'Create your account' : 'Welcome back'}</h1>
        {reviewing && (
          <p className="mt-1 text-sm text-text-muted">
            {signup ? 'Next you show that you study there, then you write your review. Your name stays hidden unless you choose to show it.' : 'Sign in to write your review.'}
          </p>
        )}
      </div>
      {error && <p role="alert" className="rounded-2xl border border-danger p-3 text-sm text-danger">{error}</p>}
      <form onSubmit={submit} className="space-y-4">
        {signup && <TextInput label="Name" autoComplete="nickname" helperText="A nickname is fine." required minLength={2} maxLength={60} value={name} onChange={(e) => setName(e.target.value)} />}
        <TextInput label="Email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} helperText={signup ? 'Any email you use. You show that you study there in the next step.' : undefined} />
        <TextInput label="Password" type="password" required autoComplete={signup ? 'new-password' : 'current-password'} value={password} onChange={(e) => setPassword(e.target.value)} />
        {!signup && (
          <Link href="/auth/forgot" className="flex min-h-11 w-fit items-center text-sm font-bold text-primary">Forgot password?</Link>
        )}
        {signup && (
          <p className="text-xs text-text-muted">
            {!password ? 'At least 8 characters with a number.' : passwordProblems(password).length ? `Needs: ${passwordProblems(password).join(', ')}` : 'Password looks good.'}
          </p>
        )}
        <Button type="submit" size="large" className="w-full" disabled={busy}>
          {busy ? 'Please wait...' : signup ? 'Create account' : 'Sign in'}
        </Button>
      </form>
      {google && (
        <Button type="button" variant="secondary" className="w-full" onClick={() => signIn('google', { callbackUrl })}>
          Continue with Google
        </Button>
      )}
      <p className="text-center text-xs text-text-muted">
        By continuing you agree to our <Link href="/terms" className="text-primary underline">Terms</Link> and{' '}
        <Link href="/privacy" className="text-primary underline">Privacy Policy</Link>.
      </p>
    </div>
  );
}
