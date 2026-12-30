import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AddContribution, VoteButtons } from '@/components/ContributionActions';
import ContributionCard from '@/components/ContributionCard';
import Criteria from '@/components/Criteria';
import ReviewList from '@/components/ReviewList';
import Button from '@/components/ui/Button';
import { getMembership } from '@/lib/contribution-store';
import { getPublishedReviews } from '@/lib/data';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/session';

export const dynamic = 'force-dynamic';

const card = 'card p-6';

export default async function DepartmentPage(props: { params: Promise<{ id: string; deptId: string }>; searchParams: Promise<{ view?: string }> }) {
  const params = await props.params;
  const searchParams = await props.searchParams;
  const department = await prisma.department.findFirst({
    where: { slug: params.deptId, university: { slug: params.id } },
    include: {
      university: true,
      courses: { orderBy: { code: 'asc' }, include: { _count: { select: { reviews: { where: { status: 'PUBLISHED' } } } } } },
      instructors: { orderBy: { name: 'asc' } },
    },
  });
  if (!department) notFound();
  const reviews = await getPublishedReviews({ departmentId: department.id }, { take: 100 });
  const base = `/universities/${params.id}`;
  const programs = await prisma.program.findMany({
    where: { universityId: department.universityId, offeredBy: { contains: department.name, mode: 'insensitive' } },
    orderBy: { name: 'asc' },
    select: { id: true, slug: true, name: true, _count: { select: { courses: true } } },
  });
  const user = await getCurrentUser();
  const membership = user && (await getMembership(user));
  const member = Boolean(membership?.verified && membership.department.id === department.id);
  // Someone who belongs to another department reads this one and writes nothing in it.
  const elsewhere = Boolean(user?.departmentId && user.departmentId !== department.id);
  const votes = { select: { agree: true, reason: true, userId: true } };
  const [notes, pending] = await Promise.all([
    prisma.contribution.findMany({ where: { departmentId: department.id, kind: 'INFO', status: 'LIVE' }, include: { votes }, orderBy: { decidedAt: 'desc' } }),
    prisma.contribution.findMany({ where: { departmentId: department.id, status: 'PENDING' }, include: { votes }, orderBy: { createdAt: 'asc' } }),
  ]);
  // What is still being voted on is for this department's students only.
  const open = member ? pending : [];
  const disputed = new Set(pending.filter((p) => p.isFix).map((p) => p.courseId ?? p.replacesId));
  // Instructor pages wait until there is enough data, so this lists names and no scores.
  const view = searchParams.view === 'instructors' && department.instructors.length ? 'instructors' : 'courses';

  return (
    <div className="max-w-[960px] mx-auto px-4 lg:px-8 py-8 space-y-6">
      <nav aria-label="Breadcrumb" className="text-xs text-text-muted flex gap-2 flex-wrap">
        <Link href="/universities">Universities</Link> <span>/</span>
        <Link href={base}>{department.university.name}</Link> <span>/</span>
        <span className="text-text">{department.name}</span>
      </nav>
      <header className={`${card} flex flex-wrap items-center justify-between gap-4`}>
        <div>
          <h1 className="text-2xl font-display font-bold">{department.name}</h1>
          {department.school && <p className="text-sm font-semibold">{department.school}</p>}
          <p className="text-sm text-text-muted">{reviews.length} verified reviews</p>
        </div>
        {elsewhere ? (
          <p className="text-sm text-text-muted">You can read this department. Only its students can add or review here.</p>
        ) : (
          <Button href={`/review/new?university=${params.id}&department=${department.id}`}>Write a Review</Button>
        )}
      </header>
      {member && (
        <section className="space-y-3">
          <h2 className="font-display text-xl font-medium">Add to your department</h2>
          <div className="flex flex-wrap items-start gap-3">
            <AddContribution departmentId={department.id} kind="COURSE" label="Add a course" />
            <AddContribution departmentId={department.id} kind="INFO" label="Add other information" />
          </div>
        </section>
      )}
      {open.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-display text-xl font-medium">Waiting for classmates</h2>
          {open.map((item) => (
            <ContributionCard key={item.id} item={item} note={item.userId === user!.id ? 'Yours' : undefined}>
              {item.userId !== user!.id && <VoteButtons id={item.id} mine={item.votes.find((v) => v.userId === user!.id)?.agree} />}
            </ContributionCard>
          ))}
        </section>
      )}
      {programs.length > 0 && (
        <section className={card}>
          <h2 className="font-display text-xl font-medium mb-2">Programs</h2>
          <ul className="divide-y divide-border">
            {programs.map((p) => (
              <li key={p.id}>
                <Link href={`${base}/programs/${p.slug}`} prefetch={false} className="flex min-h-12 flex-col justify-center py-2.5 hover:text-primary">
                  <span className="font-semibold leading-snug">{p.name}</span>
                  <span className="text-xs text-text-muted">{p._count.courses ? 'Courses by semester' : 'Courses not added yet'}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      <section className={card}>
        <h2 className="font-display text-xl font-medium mb-4">Ratings out of 5</h2>
        <Criteria reviews={reviews} />
      </section>
      <section className="space-y-3">
        <div className="flex gap-3">
          <Link href="?view=courses" aria-current={view === 'courses' ? 'page' : undefined} className={view === 'courses' ? 'font-bold text-primary' : 'text-text-muted'}>Courses</Link>
          {department.instructors.length > 0 && (
            <Link href="?view=instructors" aria-current={view === 'instructors' ? 'page' : undefined} className={view === 'instructors' ? 'font-bold text-primary' : 'text-text-muted'}>Instructors</Link>
          )}
        </div>
        {view === 'courses' ? (
          department.courses.length ? (
            department.courses.map((c) => (
              <Link key={c.id} href={`${base}/departments/${department.slug}/courses/${c.slug}`} className={`${card} block hover:border-primary`}>
                <h3 className="font-medium">{c.code}: {c.title}</h3>
                <p className="text-xs text-text-muted">
                  {c.semester ? `Semester ${c.semester} · ` : ''}{c.credits ? `${c.credits} credit hours · ` : ''}{c._count.reviews} verified reviews
                </p>
                {disputed.has(c.id) && <p className="text-xs font-bold text-danger">Disputed: a correction is being voted on</p>}
              </Link>
            ))
          ) : (
            <p className="text-sm text-text-muted">No courses listed yet.</p>
          )
        ) : (
          department.instructors.map((i) => (
            <div key={i.id} className={card}>
              <h3 className="font-medium">{i.name}</h3>
              <p className="text-xs text-text-muted">{i.designation}</p>
            </div>
          ))
        )}
      </section>
      {notes.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-display text-xl font-medium">From students here</h2>
          {notes.map((n) => (
            <article key={n.id} className={`${card} space-y-2`}>
              <h3 className="font-semibold break-words">{n.title}</h3>
              {disputed.has(n.id) && <p className="text-xs font-bold text-danger">Disputed: a correction is being voted on</p>}
              <p className="whitespace-pre-line break-words text-sm">{n.details}</p>
              {n.sourceUrl && <a href={n.sourceUrl} target="_blank" rel="noreferrer nofollow ugc" className="block break-all text-sm font-bold text-primary">{n.sourceUrl}</a>}
              {member && !disputed.has(n.id) && <AddContribution departmentId={department.id} kind="INFO" fixes={n.id} current={{ title: n.title, details: n.details, sourceUrl: n.sourceUrl }} label="Suggest a correction" />}
            </article>
          ))}
        </section>
      )}
      <section>
        <h2 className="font-display text-xl font-medium mb-3">Department reviews</h2>
        <ReviewList reviews={reviews} />
      </section>
    </div>
  );
}
