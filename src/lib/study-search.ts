/** Finds degree programs and the courses inside them, for the search box and the results page. */
import type { Prisma } from '@prisma/client';
import { isElectiveSlot, planDepartment, titleSlug } from '@/lib/plan-courses';
import { prisma } from '@/lib/prisma';
import { MIN_STUDY_QUERY, studyWords } from '@/lib/study-words';

export type StudyMatches = {
  programs: { name: string; university: string; href: string }[];
  courses: { title: string; code: string | null; program: string; university: string; semester: number; href: string }[];
};

const NONE: StudyMatches = { programs: [], courses: [] };
const university = { select: { name: true, slug: true } } as const;

export async function searchStudy(q: string, take: number): Promise<StudyMatches> {
  const words = studyWords(q);
  if (q.trim().length < MIN_STUDY_QUERY || !words.length) return NONE;
  const has = (word: string) => ({ contains: word, mode: 'insensitive' as const });

  const inName = (w: string) => ({ name: has(w) });
  const inCourse = (w: string) => ({ OR: [{ title: has(w) }, { code: has(w) }] });
  const findPrograms = (where: Prisma.ProgramWhereInput) =>
    prisma.program.findMany({ where: { ...where, courses: { some: {} } }, select: { name: true, slug: true, university }, orderBy: { name: 'asc' }, take });
  const findCourses = (where: Prisma.ProgramCourseWhereInput) =>
    prisma.programCourse.findMany({
      where,
      select: {
        title: true,
        code: true,
        semester: true,
        program: { select: { name: true, slug: true, offeredBy: true, level: true, university: { select: { ...university.select, departments: { select: { name: true, school: true, slug: true } } } } } },
      },
      orderBy: [{ title: 'asc' }, { programId: 'asc' }],
      take: 60,
    });

  let [programs, courses] = await Promise.all([findPrograms({ AND: words.map(inName) }), findCourses({ AND: words.map(inCourse) })]);
  // "data structures nust": nothing is called that, so let some of the words name the university.
  if (!programs.length && !courses.length && words.length > 1) {
    const at = (w: string) => ({ university: inName(w) });
    [programs, courses] = await Promise.all([
      findPrograms({ AND: [...words.map((w) => ({ OR: [inName(w), at(w)] })), { OR: words.map(inName) }] }),
      findCourses({ AND: [...words.map((w) => ({ OR: [inCourse(w), { program: at(w) }] })), { OR: words.map(inCourse) }] }),
    ]);
  }

  const typed = q.trim().toLowerCase();
  // "Data Structures" before "Advanced Data Structures", and before its lab.
  const rank = (title: string) => (title.toLowerCase() === typed ? 0 : title.toLowerCase().startsWith(typed) ? 1 : 2);
  const seen = new Set<string>();
  return {
    programs: programs.map((p) => ({ name: p.name, university: p.university.name, href: `/universities/${p.university.slug}/programs/${p.slug}` })),
    courses: courses
      .sort((a, b) => rank(a.title) - rank(b.title))
      .filter((c) => {
        const key = `${c.title.toLowerCase()}|${c.program.university.slug}`;
        return !seen.has(key) && Boolean(seen.add(key));
      })
      .slice(0, take)
      .map((c) => {
        const base = `/universities/${c.program.university.slug}`;
        // Straight to the course where a department has it, else to its place in the plan.
        const department = isElectiveSlot(c.title) ? undefined : planDepartment(c.program.university.departments, c.program);
        return {
          title: c.title,
          code: c.code,
          program: c.program.name,
          university: c.program.university.name,
          semester: c.semester,
          href: department ? `${base}/departments/${department.slug}/courses/${titleSlug(c.title)}` : `${base}/programs/${c.program.slug}#semester-${c.semester}`,
        };
      }),
  };
}
