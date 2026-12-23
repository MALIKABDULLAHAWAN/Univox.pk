import ConfirmEmail from '@/components/ConfirmEmail';
import { requirePageUser } from '@/lib/session';

export const dynamic = 'force-dynamic';

export default async function VerifyPage(props: { searchParams: Promise<{ token?: string }> }) {
  const searchParams = await props.searchParams;
  const token = searchParams.token ?? '';
  await requirePageUser(`/verify?token=${encodeURIComponent(token)}`);
  return (
    <div className="max-w-md mx-auto px-4 py-16 text-center space-y-6">
      <h1 className="text-2xl font-display font-bold">Verify your university email</h1>
      {token ? <ConfirmEmail token={token} /> : <p>This link is incomplete.</p>}
    </div>
  );
}
