/** The courses of one department, read from its study plans and its own course rows. */
import { cache } from 'react';
import { ApiError } from '@/lib/api';
import { mergeCourses, offersProgram, PLAN_REF, type CourseEntry } from '@/lib/plan-courses';
import { prisma } from '@/lib/prisma';

export const departmentCourses = cache(async (departmentId: string): Promise<CourseEntry[]> => {
  const department = await prisma.department.findUnique({
    where: { id: departmentId },
    include: { courses: true, university: { select: { departments: { select: { name: true } } } } },
  });
  if (!department) return [];
  // The eight semesters are a Bachelor's degree. A Master's plan would mix its own in.
  const programs = await prisma.program.findMany({
    where: { universityId: department.universityId, level: 'Bachelor', courses: { some: {} } },
    select: {
      name: true,
      offeredBy: true,
      courses: { orderBy: [{ semester: 'asc' }, { position: 'asc' }], select: { semester: true, code: true, title: true, credits: true } },
    },
  });
  return mergeCourses(programs.filter((p) => offersProgram(department, p, department.university.departments)), department.courses);
});

/**
 * The row for a course, made on first use for one that so far only a study plan
 * lists. Call it only after checking that the student may write here.
 */
export async function ensureCourse(departmentId: string, ref: string): Promise<string> {
  if (!ref.startsWith(PLAN_REF)) return ref;
  const slug = ref.slice(PLAN_REF.length);
  const entry = (await departmentCourses(departmentId)).find((c) => (c.planSlug === slug || c.aliases.includes(slug)) && !c.slot);
  if (!entry) throw new ApiError(404, 'That course is not in this department');
  if (entry.id) return entry.id;
  const row = await prisma.course.upsert({
    where: { departmentId_slug: { departmentId, slug: entry.slug } },
    create: { departmentId, slug: entry.slug, code: entry.code, title: entry.title },
    update: {},
  });
  return row.id;
}
