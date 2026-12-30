import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { requireAdminPage } from '@/lib/session';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  await requireAdminPage();
  const [held, reported, takedowns, cards, published, students, accounts, added] = await Promise.all([
    prisma.review.count({ where: { status: 'PENDING' } }),
    prisma.review.count({ where: { flags: { some: { status: 'OPEN' } } } }),
    prisma.takedownRequest.count({ where: { resolvedAt: null } }),
    prisma.affiliation.count({ where: { status: 'PENDING', method: 'MODERATOR' } }),
    prisma.review.count({ where: { status: 'PUBLISHED' } }),
    prisma.affiliation.count({ where: { status: 'VERIFIED' } }),
    prisma.user.count({ where: { deletedAt: null } }),
    prisma.contribution.count({ where: { status: 'PENDING' } }),
  ]);

  const waiting = [
    { label: 'Removal requests', count: takedowns, href: '/admin/takedowns', note: 'From universities or people named. Answer these first.' },
    { label: 'Reported reviews', count: reported, href: '/admin/reviews?view=reported', note: 'Three reports hide a review until you decide.' },
    { label: 'Held reviews', count: held, href: '/admin/reviews?view=held', note: 'Stopped by the filter, or written while a card waits.' },
    { label: 'Card checks', count: cards, href: '/admin/cards', note: 'Students who sent a card or fee voucher.' },
    { label: 'Added by students', count: added, href: '/admin/courses', note: 'Courses and notes waiting for votes. You can decide any of them.' },
  ];

  return (
    <>
      <h1 className="font-display text-3xl font-extrabold">Waiting for you</h1>
      <ul className="grid gap-3 sm:grid-cols-2">
        {waiting.map((w) => (
          <li key={w.href}>
            <Link href={w.href} prefetch={false} className="card block h-full space-y-1 p-5 hover:border-primary">
              <span className="font-display text-3xl font-extrabold">{w.count}</span>
              <span className="block font-bold">{w.label}</span>
              <span className="block text-sm text-text-muted">{w.note}</span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="text-sm text-text-muted">
        {published} published reviews · {students} student verifications · {accounts} accounts
      </p>
    </>
  );
}
