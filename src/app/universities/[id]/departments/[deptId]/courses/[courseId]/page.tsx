import Link from 'next/link';
import { notFound } from 'next/navigation';
import Criteria from '@/components/Criteria';
import ReviewList from '@/components/ReviewList';
import Button from '@/components/ui/Button';
import { getPublishedReviews } from '@/lib/data';
import { prisma } from '@/lib/prisma';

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

  return (
    <div className="max-w-[960px] mx-auto px-4 lg:px-8 py-8 space-y-6">
      <nav aria-label="Breadcrumb" className="text-xs text-text-muted flex gap-2 flex-wrap">
        <Link href={base}>{course.department.university.name}</Link> <span>/</span>
        <Link href={`${base}/departments/${params.deptId}`}>{course.department.name}</Link> <span>/</span>
        <span className="text-text">{course.code}</span>
      </nav>
      <header className="bg-surface border border-border rounded-[24px] p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-bold">{course.code}: {course.title}</h1>
          <p className="text-sm text-text-muted">{reviews.length} verified reviews</p>
        </div>
        <Button href={`/review/new?university=${params.id}&department=${course.departmentId}&course=${course.id}`}>Review this course</Button>
      </header>
      <section className="bg-surface border border-border rounded-[24px] p-6">
        <h2 className="font-serif text-xl font-medium mb-4">Ratings out of 5</h2>
        <Criteria reviews={reviews} />
      </section>
      <ReviewList reviews={reviews} />
    </div>
  );
}
