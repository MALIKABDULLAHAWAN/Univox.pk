'use client';

import { useState } from 'react';
import Button from '@/components/ui/Button';
import TextInput from '@/components/ui/TextInput';
import { ArrowLeft, Mail, AlertCircle, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';

export default function SignUpPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Live password checklist
  const hasMinLength = password.length >= 8;
  const hasNumber = /\d/.test(password);
  const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasMinLength || !hasNumber) {
      setError('Please satisfy all required password criteria');
      return;
    }

    setError(null);
    setLoading(true);

    try {
      // Simulate registration
      await new Promise((res) => setTimeout(res, 1200));
      setSuccess(true);
    } catch (err) {
      setError('An account with this email already exists.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full bg-surface border border-border rounded-[32px] p-8 shadow-lg text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-serif font-bold">Account Created!</h1>
          <p className="text-sm text-text-muted">
            We've sent a verification link to <strong>{email}</strong>. Please check your inbox to activate your account.
          </p>
          <Button href="/auth/signin" className="w-full">
            Proceed to Sign In
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full bg-surface border border-border rounded-[32px] p-8 shadow-lg space-y-8">
        <div className="flex items-center gap-3 mb-2">
          <Link href="/auth/signin" className="p-1 rounded-full hover:bg-surface-muted transition-colors">
            <ArrowLeft className="w-5 h-5 text-primary" />
          </Link>
          <h1 className="text-2xl font-serif font-bold">Create Account</h1>
        </div>

        <p className="text-xs text-text-muted">
          Join thousands of Pakistani students sharing verified university and program experiences.
        </p>

        {error && (
          <div className="bg-red-50 text-red-600 rounded-[12px] p-4 flex items-center gap-3 text-sm">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <TextInput
            label="Full Name / Display Pseudonym"
            placeholder="e.g. Ali Ahmed or CodeScholar"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <TextInput
            label="Email Address"
            placeholder="name@example.com (or @edu.pk)"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            helperText="Tip: using your official university email auto-verifies your student status"
            required
          />

          <TextInput
            label="Password"
            placeholder="Create a strong password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {/* Password live checklist */}
          <div className="p-3 bg-surface-muted rounded-xl space-y-1.5 text-xs text-text-muted">
            <div className="font-medium text-text mb-1">Password requirements:</div>
            <div className={`flex items-center gap-2 ${hasMinLength ? 'text-emerald-600 font-medium' : ''}`}>
              <span>{hasMinLength ? '✓' : '•'}</span> At least 8 characters
            </div>
            <div className={`flex items-center gap-2 ${hasNumber ? 'text-emerald-600 font-medium' : ''}`}>
              <span>{hasNumber ? '✓' : '•'}</span> Contains at least one number
            </div>
            <div className={`flex items-center gap-2 ${hasSpecial ? 'text-emerald-600 font-medium' : ''}`}>
              <span>{hasSpecial ? '✓' : '•'}</span> Contains a special character (optional)
            </div>
          </div>

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Creating account...' : 'Create Free Account'}
          </Button>
        </form>

        <div className="space-y-4">
          <div className="text-center text-xs text-text-muted">
            Already have an account?{' '}
            <Link href="/auth/signin" className="text-primary font-medium hover:underline">
              Sign In
            </Link>
          </div>

          <div className="flex items-center gap-4 border-t border-border pt-4">
            <div className="flex-1 border-t border-border" />
            <div className="text-xs font-medium text-text-muted">Or continue with</div>
            <div className="flex-1 border-t border-border" />
          </div>

          <div className="flex flex-col gap-3">
            <Button variant="secondary" className="flex items-center justify-center gap-3">
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              Sign up with Google
            </Button>
          </div>
        </div>

        <div className="text-center text-xs text-text-muted">
          By signing up, you agree to our{' '}
          <Link href="/terms" className="text-primary hover:underline">
            Terms
          </Link>{' '}
          and{' '}
          <Link href="/privacy" className="text-primary hover:underline">
            Privacy Policy
          </Link>.
        </div>
      </div>
    </div>
  );
}

