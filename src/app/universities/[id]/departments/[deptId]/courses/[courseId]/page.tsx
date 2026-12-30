import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AddContribution } from '@/components/ContributionActions';
import Criteria from '@/components/Criteria';
import ReviewList from '@/components/ReviewList';
import Button from '@/components/ui/Button';
import { getMembership } from '@/lib/contribution-store';
import { getPublishedReviews } from '@/lib/data';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/session';

export const dynamic = 'force-dynamic';

export default async function CoursePage(props: { params: Promise<{ id: string; deptId: string; courseId: string }> }) {
  const params = await props.params;
  const course = await prisma.course.findFirst({
    where: { slug: params.courseId, department: { slug: params.deptId, university: { slug: params.id } } },
    include: { department: { include: { university: true } } },
  });
  if (!course) notFound();
  const reviews = await getPublishedReviews({ courseId: course.id }, { take: 100 });
  const base = `/universities/${params.id}`;
  const user = await getCurrentUser();
  const membership = user && (await getMembership(user));
  const member = Boolean(membership?.verified && membership.department.id === course.departmentId);
  const elsewhere = Boolean(user?.departmentId && user.departmentId !== course.departmentId);
  const disputed = (await prisma.contribution.count({ where: { courseId: course.id, isFix: true, status: 'PENDING' } })) > 0;

  return (
    <div className="max-w-[960px] mx-auto px-4 lg:px-8 py-8 space-y-6">
      <nav aria-label="Breadcrumb" className="text-xs text-text-muted flex gap-2 flex-wrap">
        <Link href={base}>{course.department.university.name}</Link> <span>/</span>
        <Link href={`${base}/departments/${params.deptId}`}>{course.department.name}</Link> <span>/</span>
        <span className="text-text">{course.code}</span>
      </nav>
      <header className="card p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold">{course.code}: {course.title}</h1>
          <p className="text-sm text-text-muted">
            {course.semester ? `Semester ${course.semester} · ` : ''}{course.credits ? `${course.credits} credit hours · ` : ''}{reviews.length} verified reviews
          </p>
          {course.sourceUrl && <a href={course.sourceUrl} target="_blank" rel="noreferrer nofollow ugc" className="text-sm font-bold text-primary">Official outline</a>}
          {disputed && <p className="text-sm font-bold text-danger">Disputed: a correction is being voted on</p>}
        </div>
        {elsewhere ? (
          <p className="text-sm text-text-muted">Only students of this department can review it.</p>
        ) : (
          <Button href={`/review/new?university=${params.id}&department=${course.departmentId}&course=${course.id}`}>Review this course</Button>
        )}
      </header>
      {member && !disputed && <AddContribution departmentId={course.departmentId} kind="COURSE" fixes={course.id} current={{ code: course.code, title: course.title, semester: course.semester, credits: course.credits, sourceUrl: course.sourceUrl }} label="Something wrong? Suggest a correction" />}
      <section className="card p-6">
        <h2 className="font-display text-xl font-medium mb-4">Ratings out of 5</h2>
        <Criteria reviews={reviews} />
      </section>
      <ReviewList reviews={reviews} />
    </div>
  );
}
