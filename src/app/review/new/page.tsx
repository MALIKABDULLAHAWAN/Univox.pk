import Link from 'next/link';
import Avatar from '@/components/Avatar';
import ReviewForm from '@/components/ReviewForm';
import VerifyEnrolment from '@/components/VerifyEnrolment';
import Button from '@/components/ui/Button';
import { getUniversitySummaries } from '@/lib/data';
import { filterUniversities, parseFilters } from '@/lib/filters';
import { shortName } from '@/lib/labels';
import { mailConfigured } from '@/lib/mail';
import { prisma } from '@/lib/prisma';
import { requirePageUser } from '@/lib/session';

export const dynamic = 'force-dynamic';

const PICKER_SIZE = 24;

export default async function WriteReviewPage(props: { searchParams: Promise<{ university?: string; department?: string; course?: string; q?: string }> }) {
  const searchParams = await props.searchParams;
  const query = new URLSearchParams(searchParams as Record<string, string>).toString();
  const user = await requirePageUser(query ? `/review/new?${query}` : '/review/new');

  const matches = searchParams.university ? [] : filterUniversities(await getUniversitySummaries(), parseFilters({ q: searchParams.q }));
  const university = searchParams.university
    ? await prisma.university.findUnique({
        where: { slug: searchParams.university },
        include: {
          fees: { select: { programName: true } },
          departments: { orderBy: { name: 'asc' }, include: { courses: { orderBy: { code: 'asc' } } } },
        },
      })
    : null;
  const affiliation = university
    ? await prisma.affiliation.findUnique({ where: { userId_universityId: { userId: user.id, universityId: university.id } } })
    : null;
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
          <form action="/review/new" method="get" role="search" className="flex gap-2">
            <input name="q" type="search" defaultValue={searchParams.q} aria-label="Find your university" placeholder="Name, short name or city" className="field min-w-0 flex-1" />
            <Button type="submit" variant="secondary">Search</Button>
          </form>
          {!matches.length && <p className="text-text-muted">No university matches. Try its short name or city.</p>}
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {matches.slice(0, PICKER_SIZE).map((u) => (
              <li key={u.slug}>
                <Link href={`/review/new?university=${u.slug}`} className="card flex h-full flex-col items-center gap-2 p-4 text-center hover:border-primary">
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
            {affiliation?.status === 'VERIFIED' ? (
              <ReviewForm
                universityId={university.id}
                departments={university.departments}
                programs={[...new Set(university.fees.map((f) => f.programName))]}
                initialDepartment={searchParams.department ?? ''}
                initialCourse={searchParams.course ?? ''}
              />
            ) : (
              <div className="space-y-4">
                <h2 className="font-display text-xl font-extrabold">First, show that you study here</h2>
                <p className="text-sm text-text-muted">Your review can stay under a pseudonym.</p>
                {affiliation?.status === 'PENDING' && affiliation.method === 'MODERATOR' && (
                  <p className="text-sm font-bold">A moderator is checking your request.</p>
                )}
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
