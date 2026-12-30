import Link from 'next/link';
import { NameForm, NameOnReviews, PasswordForm, ReviewName, ThemePicker } from '@/components/AccountSettings';
import { DepartmentPicker } from '@/components/ContributionActions';
import { DeleteAccount, EditReview, SignOut } from '@/components/DashboardActions';
import Button from '@/components/ui/Button';
import { prisma } from '@/lib/prisma';
import { CONFIRMATIONS_FOR_BADGE } from '@/lib/review-rules';
import { isAdmin, requirePageUser } from '@/lib/session';

export const dynamic = 'force-dynamic';

const card = 'card p-5 space-y-3';
const STATUS = { PENDING: 'Held for a check', PUBLISHED: 'Published', REJECTED: 'Removed', FLAGGED: 'Hidden after reports' };
const VERIFICATION = { VERIFIED: 'Verified', PENDING: 'Waiting', REJECTED: 'Not approved' };

function Section({ title, about, children }: { title: string; about?: string; children: React.ReactNode }) {
  return (
    <section className="card space-y-4 p-5">
      <div>
        <h2 className="text-xl font-display font-extrabold">{title}</h2>
        {about && <p className="mt-1 text-sm text-text-muted">{about}</p>}
      </div>
      {children}
    </section>
  );
}

export default async function DashboardPage(props: { searchParams: Promise<{ tab?: string }> }) {
  const { tab } = await props.searchParams;
  const user = await requirePageUser(tab === 'settings' ? '/dashboard?tab=settings' : '/dashboard');
  const admin = isAdmin(user);
  const [reviews, affiliations, savedCount, login] = await Promise.all([
    prisma.review.findMany({
      where: { userId: user.id },
      include: {
        university: true,
        actions: { orderBy: { createdAt: 'desc' }, take: 1 },
        _count: { select: { confirmations: true, evidence: true, flags: { where: { status: 'RESOLVED' } } } },
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.affiliation.findMany({ where: { userId: user.id }, include: { university: true } }),
    prisma.savedUniversity.count({ where: { userId: user.id } }),
    prisma.user.findUnique({ where: { id: user.id }, select: { password: true } }),
  ]);

  // A visible badge only. It does not weight any rating.
  const confirmed = reviews.filter((r) => r._count.confirmations >= CONFIRMATIONS_FOR_BADGE).length;
  const upheld = reviews.reduce((n, r) => n + r._count.flags, 0);
  const credibility = upheld > confirmed ? 'Under review' : confirmed >= 3 ? 'Trusted' : confirmed >= 1 ? 'Confirmed' : 'New';

  // An admin has no reviews of their own to manage, only the account.
  const settings = admin || tab === 'settings';
  const verified = affiliations.filter((a) => a.status === 'VERIFIED');
  const department = user.departmentId
    ? await prisma.department.findUnique({ where: { id: user.departmentId }, include: { university: true } })
    : null;
  // Where they may pick from: verified, or with a card still waiting.
  const choices =
    settings && !admin && !department
      ? await prisma.university.findMany({
          where: { id: { in: affiliations.filter((a) => a.status === 'VERIFIED' || (a.status === 'PENDING' && a.method === 'MODERATOR')).map((a) => a.universityId) } },
          include: { departments: { orderBy: { name: 'asc' } } },
        })
      : [];
  const stats = [
    ['Reviews', reviews.length],
    ['Saved', savedCount],
    ['Confirmations', reviews.reduce((n, r) => n + r._count.confirmations, 0)],
  ];
  const tabStyle = (active: boolean) => `flex min-h-11 items-center justify-center rounded-full text-sm font-bold ${active ? 'bg-surface text-text shadow-sm' : 'text-text-muted'}`;

  return (
    <div className="max-w-[720px] mx-auto px-4 lg:px-8 py-8 space-y-6">
      <header className="card space-y-5 p-5">
        <div className="flex items-center gap-4">
          <span aria-hidden className="grid h-16 w-16 shrink-0 place-items-center rounded-3xl bg-primary font-display text-2xl font-extrabold text-on-primary">
            {(user.name || user.email || '?').trim().charAt(0).toUpperCase()}
          </span>
          <div className="min-w-0">
            <h1 className="truncate text-2xl font-display font-extrabold">{user.name || 'Your account'}</h1>
            <p className="truncate text-sm text-text-muted">{user.email}</p>
            <p className="mt-2 inline-block rounded-full bg-primary-soft px-3 py-1 text-xs font-bold text-primary">
              {admin ? 'Admin' : verified.length ? `Verified student · ${credibility}` : 'Not verified yet'}
            </p>
          </div>
        </div>
        {!admin && (
          <dl className="grid grid-cols-3 gap-2 text-center">
            {stats.map(([label, value]) => (
              <div key={label} className="flex flex-col-reverse rounded-2xl bg-surface-muted py-3">
                <dt className="text-xs text-text-muted">{label}</dt>
                <dd className="font-display text-2xl font-extrabold">{value}</dd>
              </div>
            ))}
          </dl>
        )}
        <div className="flex flex-wrap gap-2">
          <Button href="/saved" variant="secondary">Saved universities</Button>
          {admin && <Button href="/admin">Admin</Button>}
        </div>
      </header>

      {!admin && (
        <nav aria-label="Account" className="grid grid-cols-2 rounded-full bg-surface-muted p-1">
          <Link href="/dashboard" aria-current={settings ? undefined : 'page'} className={tabStyle(!settings)}>My reviews</Link>
          <Link href="/dashboard?tab=settings" aria-current={settings ? 'page' : undefined} className={tabStyle(settings)}>Settings</Link>
        </nav>
      )}

      {!settings ? (
        <section className="space-y-4">
          <h2 className="sr-only">My reviews</h2>
          {!reviews.length && (
            <div className={card}>
              <p className="text-sm text-text-muted">You have not written any reviews yet.</p>
              <Button variant="accent" href="/review/new">{verified.length ? 'Write a review' : 'Verify and write a review'}</Button>
            </div>
          )}
          {reviews.map((r) => (
            <article key={r.id} className={card}>
              <div className="flex flex-wrap justify-between gap-2 text-sm">
                <strong>{r.university.name} · {r.program} · {r.academicYear}</strong>
                <span>{STATUS[r.status]}</span>
              </div>
              <p className="text-sm whitespace-pre-line break-words">{r.comment}</p>
              <p className="text-xs text-text-muted">
                {r.overallRating}/5 · {r._count.confirmations} confirmations · {r._count.evidence} evidence files
              </p>
              {r.actions[0]?.reason && <p className="text-sm">Note from univox: {r.actions[0].reason}</p>}
              {r.status !== 'REJECTED' && (
                <>
                  <EditReview reviewId={r.id} comment={r.comment} canAddEvidence={(r.status === 'PENDING' || r.status === 'PUBLISHED') && r._count.evidence < 3} />
                  <ReviewName reviewId={r.id} hidden={r.isAnonymous} />
                </>
              )}
            </article>
          ))}
        </section>
      ) : (
        <>
          <Section title="Profile">
            <NameForm name={user.name ?? ''} />
            <p className="text-sm text-text-muted">You sign in with <strong className="break-all text-text">{user.email}</strong></p>
          </Section>

          {!admin && (
            <>
              <Section title="Your university" about="Verifying lets you write reviews.">
                {!affiliations.length && <p className="text-sm">You have not verified a university yet.</p>}
                <ul className="space-y-2">
                  {affiliations.map((a) => (
                    <li key={a.id} className="flex flex-wrap items-center justify-between gap-2 text-sm">
                      <Link href={`/universities/${a.university.slug}`} className="font-bold">{a.university.name}</Link>
                      <span className="rounded-full bg-surface-muted px-3 py-1 text-xs font-bold">{VERIFICATION[a.status]}</span>
                    </li>
                  ))}
                </ul>
                <Button href="/review/new" variant="secondary">Verify or write a review</Button>
                {department ? (
                  <p className="text-sm">
                    Your department: <Link href={`/universities/${department.university.slug}/departments/${department.slug}`} className="font-bold">{department.name}</Link>, {department.university.name}. Only a univox admin can change it.
                  </p>
                ) : choices.some((u) => u.departments.length) ? (
                  <DepartmentPicker
                    groups={choices.filter((u) => u.departments.length).map((u) => ({ university: u.name, departments: u.departments.map((d) => ({ id: d.id, name: d.school ? `${d.name}, ${d.school}` : d.name })) }))}
                  />
                ) : (
                  choices.length > 0 && <p className="text-sm text-text-muted">We haven&apos;t listed the departments of your university yet.</p>
                )}
              </Section>

              <Section title="Privacy" about="Whether other people see your name on your reviews.">
                <NameOnReviews total={reviews.length} shown={reviews.filter((r) => !r.isAnonymous).length} />
              </Section>
            </>
          )}

          <Section title="Password">
            {login?.password ? <PasswordForm /> : <p className="text-sm">You sign in with Google, so there is no password here.</p>}
          </Section>

          <Section title="Appearance" about="Saved on this device.">
            <ThemePicker />
          </Section>

          <Section title="Your data" about="A file with your profile, reviews and saved universities.">
            <a href="/api/account/export" download className="inline-flex h-11 items-center justify-center rounded-full border border-border bg-surface px-5 text-sm font-bold hover:bg-surface-muted">
              Download my data
            </a>
            <p className="text-sm"><Link href="/privacy" className="text-primary">Privacy Policy</Link></p>
          </Section>

          <Section title="Account">
            <SignOut />
            <DeleteAccount />
          </Section>
        </>
      )}
    </div>
  );
}
