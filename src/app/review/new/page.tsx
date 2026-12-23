import ReviewForm from '@/components/ReviewForm';
import VerifyEnrolment from '@/components/VerifyEnrolment';
import Button from '@/components/ui/Button';
import { mailConfigured } from '@/lib/mail';
import { prisma } from '@/lib/prisma';
import { requirePageUser } from '@/lib/session';
import { emailMatchesDomains } from '@/lib/verification';

export const dynamic = 'force-dynamic';

export default async function WriteReviewPage(props: { searchParams: Promise<{ university?: string; department?: string; course?: string }> }) {
  const searchParams = await props.searchParams;
  const query = new URLSearchParams(searchParams as Record<string, string>).toString();
  const user = await requirePageUser(query ? `/review/new?${query}` : '/review/new');

  const universities = await prisma.university.findMany({ orderBy: { name: 'asc' }, select: { slug: true, name: true } });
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

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-6">
      <h1 className="text-3xl font-serif font-bold">Write a review</h1>
      <form action="/review/new" method="get" className="flex gap-2">
        <select name="university" defaultValue={university?.slug ?? ''} required aria-label="University" className="flex-1 min-w-0 h-11 px-3 rounded-[12px] bg-surface border border-border text-sm">
          <option value="" disabled>Which university do you attend?</option>
          {universities.map((u) => <option key={u.slug} value={u.slug}>{u.name}</option>)}
        </select>
        <Button type="submit" variant="secondary">Choose</Button>
      </form>

      {university && (
        <div className="bg-surface border border-border rounded-[24px] p-6">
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
              <h2 className="text-xl font-serif font-bold">First, verify that you study here</h2>
              <p className="text-sm text-text-muted">Your identity is never shown with your review.</p>
              {affiliation?.status === 'PENDING' && affiliation.method === 'MODERATOR' && (
                <p className="text-sm font-medium">A moderator is checking your request.</p>
              )}
              {affiliation?.status === 'REJECTED' && <p className="text-sm font-medium">Your last request was not approved. You can try again.</p>}
              <VerifyEnrolment universityId={university.id} emailEligible={mailConfigured() && Boolean(user.email && emailMatchesDomains(user.email, university.emailDomains))} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
