import AuthForm from '@/components/AuthForm';
import { googleEnabled } from '@/lib/auth';
import { safeCallbackPath } from '@/lib/safe-redirect';

export const dynamic = 'force-dynamic';

export default function SignInPage({ searchParams }: { searchParams: { callbackUrl?: string; error?: string } }) {
  return (
    <AuthForm
      mode="signin"
      callbackUrl={safeCallbackPath(searchParams.callbackUrl)}
      google={googleEnabled}
      initialError={Boolean(searchParams.error)}
    />
  );
}
