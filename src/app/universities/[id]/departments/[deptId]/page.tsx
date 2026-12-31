import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AddContribution, VoteButtons } from '@/components/ContributionActions';
import ContributionCard from '@/components/ContributionCard';
import Breadcrumb from '@/components/Breadcrumb';
import Criteria from '@/components/Criteria';
import ReviewList from '@/components/ReviewList';
import Button from '@/components/ui/Button';
import { getMembership } from '@/lib/contribution-store';
import { getPublishedReviews } from '@/lib/data';
import { departmentCourses } from '@/lib/department-courses';
import { offersProgram } from '@/lib/plan-courses';
import { shortName } from '@/lib/labels';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/session';

export const dynamic = 'force-dynamic';

const card = 'card p-5';

export async function generateMetadata(props: { params: Promise<{ id: string; deptId: string }> }): Promise<Metadata> {
  const { id, deptId } = await props.params;
  const found = await prisma.department.findFirst({ where: { slug: deptId, university: { slug: id } }, select: { name: true, university: { select: { name: true } } } });
  return found ? { title: `${found.name}, ${shortName(found.university.name)} · UniVox PK` } : {};
}

export default async function DepartmentPage(props: { params: Promise<{ id: string; deptId: string }>; searchParams: Promise<{ semester?: string }> }) {
  const params = await props.params;
  const searchParams = await props.searchParams;
  const department = await prisma.department.findFirst({
    where: { slug: params.deptId, university: { slug: params.id } },
    include: {
      university: { include: { departments: { select: { name: true } } } },
      courses: { select: { id: true, _count: { select: { reviews: { where: { status: 'PUBLISHED' } } } } } },
      instructors: { orderBy: { name: 'asc' } },
    },
  });
  if (!department) notFound();
  const reviews = await getPublishedReviews({ departmentId: department.id }, { take: 100 });
  const base = `/universities/${params.id}`;
  const programs = (
    await prisma.program.findMany({
      where: { universityId: department.universityId },
      orderBy: { name: 'asc' },
      select: { id: true, slug: true, name: true, offeredBy: true, _count: { select: { courses: true } } },
    })
  ).filter((p) => offersProgram(department, p, department.university.departments));
  const entries = await departmentCourses(department.id);
  const reviewed = new Map(department.courses.map((c) => [c.id, c._count.reviews]));
  const semesters = [...new Set([1, 2, 3, 4, 5, 6, 7, 8, ...entries.flatMap((c) => c.semesters)])].sort((a, b) => a - b);
  // "other" holds electives and anything with no set semester.
  const semester = searchParams.semester === 'other' ? null : semesters.find((n) => String(n) === searchParams.semester) ?? 1;
  const shown = entries.filter((c) => (semester === null ? !c.semesters.length && !c.slot : c.semesters.includes(semester)));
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

  return (
    <div className="max-w-[960px] mx-auto px-4 lg:px-8 py-8 space-y-6">
      <Breadcrumb
        trail={[
          { href: '/universities', label: 'Universities' },
          { href: base, label: shortName(department.university.name), full: department.university.name },
        ]}
        here={department.name}
      />
      <header className={`${card} flex flex-wrap items-center justify-between gap-4`}>
        <div>
          <h1 className="text-2xl font-display font-extrabold">{department.name}</h1>
          {department.school && <p className="text-sm font-semibold">{department.school}</p>}
          {reviews.length > 0 && <p className="text-sm text-text-muted">{reviews.length} verified {reviews.length === 1 ? 'review' : 'reviews'}</p>}
        </div>
        {elsewhere ? (
          <p className="text-sm text-text-muted">You can read this department. Only its students can add or review here.</p>
        ) : (
          <Button variant="accent" href={`/review/new?university=${params.id}&department=${department.id}`}>Write a review</Button>
        )}
      </header>
      <section id="courses" className="scroll-mt-20 space-y-3">
        <h2 className="font-display text-xl font-extrabold">Courses by semester</h2>
        <p className="text-sm font-bold text-text-muted" aria-hidden>Semester</p>
        <nav aria-label="Semesters" className="grid grid-cols-5 gap-2 sm:flex sm:flex-wrap">
          {[...semesters, null].map((n) => (
            <Link
              key={n ?? 'other'}
              href={`?semester=${n ?? 'other'}`}
              scroll={false}
              prefetch={false}
              aria-current={semester === n ? 'page' : undefined}
              aria-label={n === null ? undefined : `Semester ${n}`}
              className={`inline-flex min-h-11 min-w-11 items-center justify-center rounded-full px-3 text-sm font-bold ${n === null ? 'col-span-2' : ''} ${semester === n ? 'bg-primary text-on-primary' : 'bg-surface-muted'}`}
            >
              {n === null ? 'Electives' : n}
            </Link>
          ))}
        </nav>
        {!shown.length && (
          <p className={`${card} text-sm text-text-muted`}>
            {semester === null
              ? 'No electives listed yet. Students of this department can add the ones it offers.'
              : 'No courses listed for this semester yet. We list them from the university\'s own study plan.'}
          </p>
        )}
        {shown.map((c) =>
          c.slot ? (
            <div key={c.ref} className="rounded-3xl border border-dashed border-border p-4 text-sm text-text-muted">
              {c.title}: the study plan leaves this open. Look under <Link href="?semester=other" scroll={false} className="font-bold text-primary underline">Electives</Link>.
            </div>
          ) : (
            <Link key={c.ref} href={`${base}/departments/${department.slug}/courses/${c.slug}`} prefetch={false} className="card block p-4 hover:border-primary">
              <h3 className="font-semibold leading-snug">{c.title}</h3>
              <p className="text-xs text-text-muted">
                {[
                  c.code,
                  c.credits && `${c.credits} credit ${c.credits === '1' ? 'hour' : 'hours'}`,
                  reviewed.get(c.id ?? '') && `${reviewed.get(c.id ?? '')} ${reviewed.get(c.id ?? '') === 1 ? 'review' : 'reviews'}`,
                ].filter(Boolean).join(' · ')}
              </p>
              {/* A long list of programs buries the title, so past two it is a count. */}
              {c.programs.length > 0 && <p className="text-xs text-text-muted">{c.programs.length > 2 ? `In ${c.programs.length} programs` : c.programs.join(', ')}</p>}
              {c.id && disputed.has(c.id) && <p className="text-xs font-bold text-danger">Disputed: a correction is being voted on</p>}
            </Link>
          )
        )}
      </section>
      {member && (
        <section className="space-y-3">
          <h2 className="font-display text-xl font-extrabold">Add to your department</h2>
          <div className="flex flex-wrap items-start gap-3">
            <AddContribution key={semester ?? 'other'} departmentId={department.id} kind="COURSE" current={{ semester }} label="Add an elective or a missing course" />
            <AddContribution departmentId={department.id} kind="INFO" label="Add other information" />
          </div>
        </section>
      )}
      {open.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-display text-xl font-extrabold">Waiting for classmates</h2>
          {open.map((item) => (
            <ContributionCard key={item.id} item={item} note={item.userId === user!.id ? 'Yours' : undefined}>
              {item.userId !== user!.id && <VoteButtons id={item.id} mine={item.votes.find((v) => v.userId === user!.id)?.agree} />}
            </ContributionCard>
          ))}
        </section>
      )}
      {department.instructors.length > 0 && (
        <section className={card}>
          <h2 className="font-display text-xl font-extrabold mb-2">Instructors</h2>
          <ul className="divide-y divide-border">
            {department.instructors.map((i) => (
              <li key={i.id} className="py-2">
                <span className="block font-semibold">{i.name}</span>
                <span className="text-xs text-text-muted">{i.designation}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
      {programs.length > 0 && (
        <section className={card}>
          <h2 className="font-display text-xl font-extrabold mb-2">Programs</h2>
          <ul className="divide-y divide-border">
            {programs.map((p) => (
              <li key={p.id}>
                <Link href={`${base}/programs/${p.slug}`} prefetch={false} className="flex min-h-12 flex-col justify-center py-2.5 hover:text-primary">
                  <span className="font-semibold leading-snug">{p.name}</span>
                  {!p._count.courses && <span className="text-xs text-text-muted">Courses not added yet</span>}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      {reviews.length > 0 && (
        <section className={card}>
          <h2 className="font-display text-xl font-extrabold mb-4">Ratings out of 5</h2>
          <Criteria reviews={reviews} />
        </section>
      )}
      {notes.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-display text-xl font-extrabold">From students here</h2>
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
      {/* With none yet, the button at the top already asks for the first. */}
      {reviews.length > 0 && (
        <section>
          <h2 className="font-display text-xl font-extrabold mb-3">Department reviews</h2>
          <ReviewList reviews={reviews} writeHref={elsewhere ? null : `/review/new?university=${params.id}&department=${department.id}`} />
        </section>
      )}
    </div>
  );
}
