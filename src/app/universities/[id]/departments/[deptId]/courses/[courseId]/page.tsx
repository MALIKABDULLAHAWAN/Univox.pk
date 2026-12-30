import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AddContribution } from '@/components/ContributionActions';
import Breadcrumb from '@/components/Breadcrumb';
import Criteria from '@/components/Criteria';
import ReviewList from '@/components/ReviewList';
import Button from '@/components/ui/Button';
import { getMembership } from '@/lib/contribution-store';
import { getPublishedReviews } from '@/lib/data';
import { departmentCourses } from '@/lib/department-courses';
import { shortName } from '@/lib/labels';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/session';

export const dynamic = 'force-dynamic';

export async function generateMetadata(props: { params: Promise<{ id: string; deptId: string; courseId: string }> }): Promise<Metadata> {
  const { id, deptId, courseId } = await props.params;
  const found = await prisma.department.findFirst({ where: { slug: deptId, university: { slug: id } }, select: { id: true, university: { select: { name: true } } } });
  const course = found && (await departmentCourses(found.id)).find((c) => c.slug === courseId || c.planSlug === courseId || c.aliases.includes(courseId));
  return found && course ? { title: `${course.title}, ${shortName(found.university.name)} · UniVox PK` } : {};
}

export default async function CoursePage(props: { params: Promise<{ id: string; deptId: string; courseId: string }> }) {
  const params = await props.params;
  const department = await prisma.department.findFirst({
    where: { slug: params.deptId, university: { slug: params.id } },
    include: { university: true },
  });
  if (!department) notFound();
  // A course from a study plan has a page before anyone has reviewed it.
  let slug = params.courseId;
  try {
    slug = decodeURIComponent(slug);
  } catch {
    // A stray % in a hand-typed address: look it up as it is.
  }
  const entries = (await departmentCourses(department.id)).filter((c) => !c.slot);
  const course = entries.find((c) => c.slug === slug) ?? entries.find((c) => c.planSlug === slug || c.aliases.includes(slug));
  if (!course) notFound();
  const reviews = course.id ? await getPublishedReviews({ courseId: course.id }, { take: 100 }) : [];
  const base = `/universities/${params.id}`;
  const departmentHref = `${base}/departments/${params.deptId}`;
  const reviewHref = `/review/new?university=${params.id}&department=${department.id}&course=${encodeURIComponent(course.ref)}`;
  const user = await getCurrentUser();
  const membership = user && (await getMembership(user));
  const member = Boolean(membership?.verified && membership.department.id === department.id);
  const elsewhere = Boolean(user?.departmentId && user.departmentId !== department.id);
  const disputed = course.id !== null && (await prisma.contribution.count({ where: { courseId: course.id, isFix: true, status: 'PENDING' } })) > 0;
  const semester = course.semesters.length ? `Semester ${[...course.semesters].sort((a, b) => a - b).join(' or ')}` : 'Elective or no set semester';

  return (
    <div className="max-w-[960px] mx-auto px-4 lg:px-8 py-8 space-y-6">
      <Breadcrumb
        trail={[
          { href: base, label: shortName(department.university.name), full: department.university.name },
          { href: departmentHref, label: department.name },
          { href: `${departmentHref}?semester=${course.semesters[0] ?? 'other'}`, label: course.semesters.length ? `Semester ${course.semesters[0]}` : 'Electives' },
        ]}
        here={course.code || course.title}
      />
      <header className="card p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-extrabold">{course.code ? `${course.code}: ` : ''}{course.title}</h1>
          <p className="text-sm text-text-muted">
            {[semester, course.credits && `${course.credits} credit hours`, reviews.length > 0 && `${reviews.length} verified ${reviews.length === 1 ? 'review' : 'reviews'}`].filter(Boolean).join(' · ')}
          </p>
          {course.programs.length > 0 && <p className="text-sm text-text-muted">{course.programs.length > 2 ? `In ${course.programs.length} programs` : course.programs.join(', ')}</p>}
          {course.sourceUrl && <a href={course.sourceUrl} target="_blank" rel="noreferrer nofollow ugc" className="text-sm font-bold text-primary">Official outline</a>}
          {disputed && <p className="text-sm font-bold text-danger">Disputed: a correction is being voted on</p>}
        </div>
        {elsewhere ? (
          <p className="text-sm text-text-muted">Only students of this department can review it.</p>
        ) : (
          // With no reviews yet, the empty list below asks for the first one.
          reviews.length > 0 && <Button variant="accent" href={reviewHref}>Review this course</Button>
        )}
      </header>
      {member && !disputed && (
        <AddContribution
          departmentId={department.id}
          kind="COURSE"
          fixes={course.ref}
          current={{ code: course.code, title: course.title, credits: course.credits, sourceUrl: course.sourceUrl }}
          label="Something wrong? Suggest a correction"
        />
      )}
      {reviews.length > 0 && (
        <section className="card p-5">
          <h2 className="font-display text-xl font-extrabold mb-4">Ratings out of 5</h2>
          <Criteria reviews={reviews} />
        </section>
      )}
      <ReviewList reviews={reviews} writeHref={elsewhere ? null : reviewHref} />
    </div>
  );
}
