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

  const other = `${signup ? '/auth/signin' : '/auth/signup'}?callbackUrl=${encodeURIComponent(callbackUrl)}`;

  return (
    <div className="max-w-md mx-auto my-12 bg-surface border border-border rounded-[32px] p-8 shadow-lg space-y-6">
      <h1 className="text-2xl font-serif font-bold">{signup ? 'Create account' : 'Sign in'}</h1>
      {error && <p role="alert" className="bg-red-50 text-red-700 rounded-[12px] p-3 text-sm">{error}</p>}
      <form onSubmit={submit} className="space-y-4">
        {signup && <TextInput label="Display name" required minLength={2} maxLength={60} value={name} onChange={(e) => setName(e.target.value)} />}
        <TextInput label="Email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} helperText={signup ? 'A university address lets you verify by email.' : undefined} />
        <TextInput label="Password" type="password" required autoComplete={signup ? 'new-password' : 'current-password'} value={password} onChange={(e) => setPassword(e.target.value)} />
        {signup && (
          <p className="text-xs text-text-muted">
            {passwordProblems(password).length ? `Needs: ${passwordProblems(password).join(', ')}` : 'Password looks good.'}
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
      <p className="text-center text-sm">
        <Link href={other} className="text-primary">{signup ? 'Already have an account? Sign in' : "Don't have an account? Sign up"}</Link>
      </p>
      <p className="text-center text-xs text-text-muted">
        By continuing you agree to our <Link href="/terms" className="text-primary">Terms</Link> and{' '}
        <Link href="/privacy" className="text-primary">Privacy Policy</Link>.
      </p>
    </div>
  );
}
