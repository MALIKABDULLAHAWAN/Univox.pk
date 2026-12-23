import AuthForm from '@/components/AuthForm';
import { googleEnabled } from '@/lib/auth';
import { safeCallbackPath } from '@/lib/safe-redirect';

export const dynamic = 'force-dynamic';

export default async function SignInPage(props: { searchParams: Promise<{ callbackUrl?: string; error?: string }> }) {
  const searchParams = await props.searchParams;
  return (
    <AuthForm
      mode="signin"
      callbackUrl={safeCallbackPath(searchParams.callbackUrl)}
      google={googleEnabled}
      initialError={Boolean(searchParams.error)}
    />
  );
}
