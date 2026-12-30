import Link from 'next/link';
import { ChevronDown, Download, EyeOff, GraduationCap, KeyRound, Palette, Star, UserRound, type LucideIcon } from 'lucide-react';
import { NameForm, NameOnReviews, PasswordForm, ReviewName, ThemePicker } from '@/components/AccountSettings';
import { DepartmentPicker } from '@/components/ContributionActions';
import { DeleteAccount, EditReview, SignOut } from '@/components/DashboardActions';
import Button from '@/components/ui/Button';
import { shortName } from '@/lib/labels';
import { prisma } from '@/lib/prisma';
import { CONFIRMATIONS_FOR_BADGE } from '@/lib/review-rules';
import { isAdmin, requirePageUser } from '@/lib/session';

export const dynamic = 'force-dynamic';

const STATUS = { PENDING: 'Held for a check', PUBLISHED: 'Published', REJECTED: 'Removed', FLAGGED: 'Hidden after reports' };
const VERIFICATION = { VERIFIED: 'Verified', PENDING: 'Waiting', REJECTED: 'Not approved' };

/** One setting: what it is and how it stands, with its controls behind a tap. */
function Row({ icon: Icon, label, value, open, children }: { icon: LucideIcon; label: string; value?: string; open?: boolean; children: React.ReactNode }) {
  return (
    <details className="group" open={open}>
      <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 px-4 [&::-webkit-details-marker]:hidden">
        <Icon className="h-5 w-5 shrink-0 text-primary" aria-hidden />
        <span className="shrink-0 font-bold">{label}</span>
        <span className="ml-auto min-w-0 truncate text-sm text-text-muted">{value}</span>
        <ChevronDown className="h-4 w-4 shrink-0 text-text-muted group-open:rotate-180" aria-hidden />
      </summary>
      <div className="space-y-3 px-4 pb-4">{children}</div>
    </details>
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
  const stats: [string, number, string?][] = [
    ['Reviews', reviews.length, '/dashboard'],
    ['Saved', savedCount, '/saved'],
    ['Confirmations', reviews.reduce((n, r) => n + r._count.confirmations, 0)],
  ];
  const shownNames = reviews.filter((r) => !r.isAnonymous).length;
  const university = verified[0] ?? affiliations[0];
  const tabStyle = (active: boolean) => `flex min-h-11 items-center justify-center rounded-full text-sm font-bold ${active ? 'bg-surface text-text shadow-sm' : 'text-text-muted'}`;

  return (
    <div className="max-w-[720px] mx-auto px-4 lg:px-8 py-6 space-y-4">
      <header className="card space-y-5 p-5">
        <div className="flex items-center gap-4">
          <span aria-hidden className="grid h-16 w-16 shrink-0 place-items-center rounded-3xl bg-primary font-display text-2xl font-extrabold text-on-primary">
            {(user.name || user.email || '?').trim().charAt(0).toUpperCase()}
          </span>
          <div className="min-w-0">
            <h1 className="truncate text-2xl font-display font-extrabold">{user.name || 'Your account'}</h1>
            <p className="truncate text-sm text-text-muted">{user.email}</p>
            <p className="mt-2 inline-block rounded-full bg-primary-soft px-3 py-1 text-xs font-bold text-primary">
              {admin ? 'Admin' : verified.length ? (credibility === 'New' ? 'Verified student' : `Verified student · ${credibility}`) : 'Not verified yet'}
            </p>
          </div>
        </div>
        {!admin && (
          <dl className="grid grid-cols-3 gap-2 text-center">
            {stats.map(([label, value, href]) => (
              <div key={label} className="relative flex flex-col-reverse rounded-2xl bg-surface-muted py-3">
                <dt className="text-xs text-text-muted">
                  {href ? <Link href={href} className="after:absolute after:inset-0">{label}</Link> : label}
                </dt>
                <dd className="font-display text-2xl font-extrabold">{value}</dd>
              </div>
            ))}
          </dl>
        )}
        {admin && (
          <div className="flex flex-wrap gap-2">
            <Button href="/saved" variant="secondary">Saved universities</Button>
            <Button href="/admin">Admin</Button>
          </div>
        )}
      </header>

      {!admin && (
        <nav aria-label="Account" className="grid grid-cols-2 rounded-full bg-surface-muted p-1">
          <Link href="/dashboard" aria-current={settings ? undefined : 'page'} className={tabStyle(!settings)}>My reviews</Link>
          <Link href="/dashboard?tab=settings" aria-current={settings ? 'page' : undefined} className={tabStyle(settings)}>Settings</Link>
        </nav>
      )}

      {!settings ? (
        <section className="space-y-3">
          <h2 className="sr-only">My reviews</h2>
          {!reviews.length && (
            <div className="card flex justify-center p-6">
              <Button variant="accent" href="/review/new">{verified.length ? 'Write your first review' : 'Verify and write a review'}</Button>
            </div>
          )}
          {reviews.map((r) => (
            <article key={r.id} className="card space-y-2 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span role="img" aria-label={`${r.overallRating} out of 5`} className="flex gap-0.5">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star key={n} className={n <= r.overallRating ? 'h-4 w-4 fill-star text-star' : 'h-4 w-4 text-border'} aria-hidden />
                  ))}
                </span>
                {r.status !== 'PUBLISHED' && <span className="rounded-full bg-surface-muted px-3 py-1 text-xs font-bold">{STATUS[r.status]}</span>}
              </div>
              <h3 className="text-sm font-bold">
                {shortName(r.university.name)} <span className="font-normal text-text-muted">· {r.program} · {r.academicYear}</span>
              </h3>
              <p className="line-clamp-3 whitespace-pre-line break-words text-sm">{r.comment}</p>
              {r._count.confirmations + r._count.evidence > 0 && (
                <p className="text-xs text-text-muted">
                  {[r._count.confirmations && `${r._count.confirmations} confirmed`, r._count.evidence && `${r._count.evidence} attached`].filter(Boolean).join(' · ')}
                </p>
              )}
              {r.actions[0]?.reason && <p className="text-sm">Note from univox: {r.actions[0].reason}</p>}
              {r.status !== 'REJECTED' && (
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <EditReview reviewId={r.id} comment={r.comment} canAddEvidence={(r.status === 'PENDING' || r.status === 'PUBLISHED') && r._count.evidence < 3} />
                  <ReviewName reviewId={r.id} hidden={r.isAnonymous} />
                </div>
              )}
            </article>
          ))}
        </section>
      ) : (
        <>
          <div className="card divide-y divide-border overflow-hidden">
            <Row icon={UserRound} label="Name" value={user.name ?? ''}>
              <NameForm name={user.name ?? ''} />
            </Row>

            {!admin && (
              <Row
                icon={GraduationCap}
                label="University"
                value={university ? `${shortName(university.university.name)} · ${VERIFICATION[university.status]}` : 'Not verified'}
                open={!verified.length || (!department && choices.some((u) => u.departments.length))}
              >
                <ul className="space-y-1">
                  {affiliations.map((a) => (
                    <li key={a.id} className="flex flex-wrap items-center justify-between gap-2 text-sm">
                      <Link href={`/universities/${a.university.slug}`} className="inline-flex min-h-11 items-center font-bold">{a.university.name}</Link>
                      <span className="rounded-full bg-surface-muted px-3 py-1 text-xs font-bold">{VERIFICATION[a.status]}</span>
                    </li>
                  ))}
                </ul>
                {department ? (
                  <p className="text-sm">
                    <Link href={`/universities/${department.university.slug}/departments/${department.slug}`} className="font-bold text-primary">{department.name}</Link>
                    <span className="block text-xs text-text-muted">Only an admin can change your department.</span>
                  </p>
                ) : choices.some((u) => u.departments.length) ? (
                  <DepartmentPicker
                    groups={choices.filter((u) => u.departments.length).map((u) => ({ university: u.name, departments: u.departments.map((d) => ({ id: d.id, name: d.school ? `${d.name}, ${d.school}` : d.name })) }))}
                  />
                ) : (
                  choices.length > 0 && <p className="text-sm text-text-muted">We haven&apos;t listed the departments of your university yet.</p>
                )}
                {!verified.length && <Button href="/review/new">Verify your university</Button>}
              </Row>
            )}

            {!admin && (
              <Row icon={EyeOff} label="Name on reviews" value={!shownNames ? 'Hidden' : shownNames === reviews.length ? 'Shown' : `Shown on ${shownNames}`}>
                <NameOnReviews total={reviews.length} shown={shownNames} />
              </Row>
            )}

            <Row icon={KeyRound} label="Password">
              {login?.password ? <PasswordForm /> : <p className="text-sm">You sign in with Google, so there is no password here.</p>}
            </Row>

            <Row icon={Palette} label="Theme">
              <ThemePicker />
            </Row>

            <a href="/api/account/export" download className="flex min-h-14 items-center gap-3 px-4 font-bold hover:bg-surface-muted">
              <Download className="h-5 w-5 shrink-0 text-primary" aria-hidden />
              Download my data
            </a>
          </div>

          <div className="flex flex-wrap items-start gap-2">
            <SignOut />
            <DeleteAccount />
          </div>
        </>
      )}
    </div>
  );
}
