import Link from 'next/link';
import Avatar from '@/components/Avatar';
import { DepartmentPicker } from '@/components/ContributionActions';
import ReviewForm from '@/components/ReviewForm';
import SearchBox from '@/components/SearchBox';
import VerifyEnrolment from '@/components/VerifyEnrolment';
import Button from '@/components/ui/Button';
import { getUniversitySummaries } from '@/lib/data';
import { departmentCourses } from '@/lib/department-courses';
import { PLAN_REF } from '@/lib/plan-courses';
import { filterUniversities, parseFilters } from '@/lib/filters';
import { shortName } from '@/lib/labels';
import { mailConfigured } from '@/lib/mail';
import { prisma } from '@/lib/prisma';
import { academicYearFor } from '@/lib/review-rules';
import { getSaved } from '@/lib/saved';
import { requirePageUser } from '@/lib/session';
import { siteUrl } from '@/lib/site';

export const dynamic = 'force-dynamic';

const PICKER_SIZE = 12;

export default async function WriteReviewPage(props: { searchParams: Promise<{ university?: string; department?: string; course?: string; q?: string }> }) {
  const searchParams = await props.searchParams;
  const query = new URLSearchParams(searchParams as Record<string, string>).toString();
  const user = await requirePageUser(query ? `/review/new?${query}` : '/review/new', 'signup');

  const found = searchParams.university ? [] : filterUniversities(await getUniversitySummaries(), parseFilters({ q: searchParams.q }));
  // Before a search, where they study is the likeliest pick, then whatever they saved.
  const picking = !searchParams.university && !searchParams.q;
  const studies = picking
    ? new Set((await prisma.affiliation.findMany({ where: { userId: user.id, status: { not: 'REJECTED' } }, select: { universityId: true } })).map((a) => a.universityId))
    : new Set<string>();
  const saved = picking ? (await getSaved()).slugs : new Set<string>();
  const rank = (u: { id: string; slug: string }) => (studies.has(u.id) ? 0 : saved.has(u.slug) ? 1 : 2);
  const matches = [...found].sort((a, b) => rank(a) - rank(b));
  const university = searchParams.university
    ? await prisma.university.findUnique({
        where: { slug: searchParams.university },
        include: {
          fees: { select: { programName: true } },
          programs: { select: { name: true } },
          departments: { orderBy: { name: 'asc' } },
        },
      })
    : null;
  const affiliation = university
    ? await prisma.affiliation.findUnique({ where: { userId_universityId: { userId: user.id, universityId: university.id } } })
    : null;
  // A card waiting to be checked is enough to write. Nothing is published until it is.
  const waiting = affiliation?.status === 'PENDING' && affiliation.method === 'MODERATOR';
  const alreadySent =
    university && affiliation && !searchParams.course
      ? await prisma.review.findUnique({
          where: { userId_scopeKey: { userId: user.id, scopeKey: `university:${university.id}:${academicYearFor(new Date())}` } },
          select: { id: true },
        })
      : null;
  // Someone reviewing a second course should not type their program and year again.
  const before = university
    ? await prisma.review.findFirst({
        where: { userId: user.id, universityId: university.id, program: { not: null } },
        orderBy: { createdAt: 'desc' },
        select: { program: true, enrollmentYear: true },
      })
    : null;
  // The courses of their own department: the only ones they may review.
  const ownCourses = university?.departments.some((d) => d.id === user.departmentId)
    ? (await departmentCourses(user.departmentId!))
        .filter((c) => !c.slot)
        .sort((a, b) => (a.semesters[0] ?? 99) - (b.semesters[0] ?? 99) || a.title.localeCompare(b.title))
        .map((c) => ({
          id: c.ref,
          // A link or draft made before the first review still names the course this way.
          plan: c.planSlug ? PLAN_REF + c.planSlug : null,
          label: [c.semesters.length ? `Sem ${c.semesters.join('/')}` : 'Elective', c.code, c.title].filter(Boolean).join(' · '),
        }))
    : [];
  const canEmail = mailConfigured();
  const pendingCode =
    university && canEmail
      ? await prisma.emailCode.findFirst({
          where: { userId: user.id, universityId: university.id, expiresAt: { gt: new Date() } },
          select: { userId: true },
        })
      : null;

  return (
    <div className="mx-auto max-w-2xl space-y-4 px-4 py-5">
      <h1 className="font-display text-3xl font-extrabold">Write a review</h1>

      {!university ? (
        <>
          <p className="font-semibold">Where do you study?</p>
          <SearchBox key={searchParams.q} action="/review/new" pick="review" label="Find your university" placeholder="Name, short name or city" defaultValue={searchParams.q} />
          {!matches.length && <p className="text-text-muted">No university matches. Try its short name or city.</p>}
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {matches.slice(0, PICKER_SIZE).map((u) => (
              <li key={u.slug}>
                <Link href={`/review/new?university=${u.slug}`} prefetch={false} className="card flex h-full flex-col items-center gap-2 p-4 text-center hover:border-primary">
                  <Avatar name={u.name} slug={u.slug} size="md" />
                  <span className="font-display font-extrabold">{shortName(u.name)}</span>
                  <span className="text-xs text-text-muted">{u.name}</span>
                </Link>
              </li>
            ))}
          </ul>
          {matches.length > PICKER_SIZE && <p className="text-sm text-text-muted">Showing {PICKER_SIZE} of {matches.length}. Search to find yours.</p>}
        </>
      ) : (
        <>
          <div className="card flex items-center gap-3 p-3">
            <Avatar name={university.name} slug={university.slug} />
            <p className="min-w-0 flex-1 text-sm font-bold">{university.name}</p>
            <Link href="/review/new" className="inline-flex min-h-11 items-center px-2 text-sm font-bold text-primary">Change</Link>
          </div>
          <div className="card p-5">
            {alreadySent ? (
              <div className="space-y-4">
                <h2 className="font-display text-xl font-extrabold">You&apos;ve reviewed it this year</h2>
                <p className="text-sm text-text-muted">Each student gets one review of a university per academic year. You can read or change yours in your dashboard.</p>
                <Button href="/dashboard">See my review</Button>
              </div>
            ) : affiliation?.status === 'VERIFIED' || waiting ? (
              <>
              {!user.departmentId && university.departments.length > 0 && (
                <div className="mb-6 space-y-3 border-b border-border pb-6">
                  <h2 className="font-display text-xl font-extrabold">
                    {searchParams.course ? 'Choose your department to review this course' : 'Choose your department to review its courses'}
                  </h2>
                  <p className="text-sm text-text-muted">Or skip this and review the university below.</p>
                  <DepartmentPicker groups={[{ university: university.name, departments: university.departments.map((d) => ({ id: d.id, name: d.school ? `${d.name}, ${d.school}` : d.name })) }]} />
                </div>
              )}
              <ReviewForm
                universityId={university.id}
                // Only their own department, so the form cannot offer what the server would refuse.
                departments={university.departments.filter((d) => d.id === user.departmentId).map((d) => ({ id: d.id, name: d.school ? `${d.name}, ${d.school}` : d.name, courses: ownCourses }))}
                departmentNote={
                  !university.departments.length
                    ? ''
                    : !user.departmentId
                      ? 'To review a department or course, choose your department at the top first.'
                      : university.departments.some((d) => d.id === user.departmentId)
                        ? 'You can review your own department and its courses.'
                        : 'Your department is at another university, so this review is about the university as a whole.'
                }
                programs={[...new Set([...university.programs, ...university.fees.map((f) => ({ name: f.programName }))].map((p) => p.name))].sort()}
                waiting={waiting}
                inviteHref={`https://wa.me/?text=${encodeURIComponent(`I just reviewed ${shortName(university.name)} on univox. Add yours so new students know what it's really like: ${siteUrl()}/review/new?university=${university.slug}`)}`}
                initialProgram={before?.program ?? ''}
                initialYear={before?.enrollmentYear ? String(before.enrollmentYear) : ''}
                initialDepartment={searchParams.department ?? ''}
                initialCourse={searchParams.course ?? ''}
              />
              </>
            ) : (
              <div className="space-y-4">
                <h2 className="font-display text-xl font-extrabold">First, show that you study here</h2>
                <p className="text-sm text-text-muted">
                  {canEmail && university.emailDomains.length > 0 ? 'A code to your university email is all it takes.' : 'You can write as soon as it\u2019s sent.'} Your name stays hidden unless you choose to show it.
                </p>
                {affiliation?.status === 'REJECTED' && <p className="text-sm font-bold">Your last request was not approved. You can try again.</p>}
                <VerifyEnrolment
                  universityId={university.id}
                  emailDomains={canEmail ? university.emailDomains : []}
                  codePending={Boolean(pendingCode)}
                />
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
