import Link from 'next/link';
import { TakedownDecision } from '@/components/ModerationActions';
import { prisma } from '@/lib/prisma';
import { requireAdminPage } from '@/lib/session';

export const dynamic = 'force-dynamic';

/** Where to find what a request is about. The address is whatever the sender typed. */
function adminLink(url: string): string | null {
  const review = /#review-([a-z0-9]+)/i.exec(url)?.[1];
  if (review) return `/admin/reviews?id=${review}`;
  const university = /\/universities\/([a-z0-9-]+)/i.exec(url)?.[1];
  return university ? `/admin/reviews?view=published&q=${university}` : null;
}

export default async function AdminTakedownsPage() {
  await requireAdminPage();
  const [open, handled] = await Promise.all([
    prisma.takedownRequest.findMany({ where: { resolvedAt: null }, orderBy: { createdAt: 'asc' }, take: 50 }),
    prisma.takedownRequest.findMany({ where: { resolvedAt: { not: null } }, orderBy: { resolvedAt: 'desc' }, take: 20 }),
  ]);

  const card = (t: (typeof open)[number]) => {
    const link = adminLink(t.reviewUrl);
    return (
      <article key={t.id} className="card space-y-2 p-5">
        <p className="text-sm font-medium">
          {t.institution} · {t.name} · {t.officialEmail}
        </p>
        <p className="text-xs text-text-muted">Sent {t.createdAt.toISOString().slice(0, 10)}</p>
        <p className="break-all text-sm">
          {t.reason.replace(/_/g, ' ').toLowerCase()}: {t.reviewUrl}
        </p>
        <p className="whitespace-pre-line break-words text-sm">{t.details}</p>
        {link && (
          <Link href={link} prefetch={false} className="inline-flex min-h-11 items-center text-sm font-semibold text-primary">
            Find the review
          </Link>
        )}
        <TakedownDecision takedownId={t.id} handled={Boolean(t.resolvedAt)} />
      </article>
    );
  };

  return (
    <>
      <h1 className="font-display text-3xl font-semibold">Removal requests</h1>
      {open.map(card)}
      {!open.length && <p className="text-sm text-text-muted">Nothing waiting.</p>}
      {handled.length > 0 && (
        <>
          <h2 className="font-display text-xl">Handled</h2>
          {handled.map(card)}
        </>
      )}
    </>
  );
}
