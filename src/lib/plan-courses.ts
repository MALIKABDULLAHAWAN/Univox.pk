/** Turns a department's study plans into the courses a student browses. Free of the database so it can be tested. */
import { codeKey, titleKey } from './contribution-rules.ts';

/** Marks a course that is in a study plan and has no row of its own yet. */
export const PLAN_REF = 'plan:';

export type PlanProgram = {
  name: string;
  courses: { semester: number; code: string | null; title: string; credits: string | null }[];
};

/** A course that has a row: reviewed already, or added by students. */
export type ListedRow = {
  id: string;
  slug: string;
  code: string;
  title: string;
  semester: number | null;
  credits: string | null;
  sourceUrl: string | null;
};

export type CourseEntry = {
  /** The row's id, or PLAN_REF and the slug while it has none. */
  ref: string;
  id: string | null;
  slug: string;
  /** The address the study plan gives it, which may differ from the row's. */
  planSlug: string | null;
  code: string;
  title: string;
  credits: string | null;
  sourceUrl: string | null;
  /** Empty for electives and courses with no set semester. */
  semesters: number[];
  programs: string[];
  /** "Elective-II" and the like: a place in the plan, not a course anyone can review. */
  slot: boolean;
};

export const titleSlug = (title: string) => titleKey(title).replace(/ /g, '-');

export const isElectiveSlot = (title: string) => /\belectives?\b/i.test(title);

/** "Department of Computer Science (E-8 Campus)" and "…Science, E-8 Campus" are one name. */
const words = (text: string) => ` ${titleKey(text)} `;

/** "BS Computer Science" and "Department of Computer Science" both come to "computer science". */
const subject = (name: string) =>
  titleKey(name.replace(/\(.*?\)/g, ' '))
    .replace(/^(bs|bsc|be|b e|b sc|bachelor of science in|bachelor of science|bachelor of|bachelor in) /, '')
    .replace(/^(department of|institute of) /, '');

/**
 * A program belongs to a department when the plan names it. A plan that names
 * only a school, or nothing, belongs to the department with the very same
 * subject. Anything less certain is left out rather than guessed.
 */
export function offersProgram(department: { name: string; school: string | null }, program: { name: string; offeredBy: string | null }): boolean {
  const offeredBy = program.offeredBy ? words(program.offeredBy) : '';
  if (offeredBy.includes(words(department.name))) return true;
  if (subject(program.name) !== subject(department.name)) return false;
  return !offeredBy || (department.school !== null && offeredBy.includes(words(department.school)));
}

/** One entry per course, however many of the department's programs teach it. */
export function mergeCourses(programs: PlanProgram[], rows: ListedRow[]): CourseEntry[] {
  const planned = new Map<string, CourseEntry>();
  for (const program of programs) {
    for (const course of program.courses) {
      const slug = titleSlug(course.title);
      if (!slug) continue;
      let entry = planned.get(slug);
      if (!entry) {
        const slot = isElectiveSlot(course.title);
        entry = { ref: PLAN_REF + slug, id: null, slug, planSlug: slug, code: course.code ?? '', title: course.title, credits: course.credits, sourceUrl: null, semesters: [], programs: [], slot };
        planned.set(slug, entry);
      }
      if (!entry.semesters.includes(course.semester)) entry.semesters.push(course.semester);
      if (!entry.programs.includes(program.name)) entry.programs.push(program.name);
    }
  }

  const open = [...planned.values()].filter((e) => !e.slot);
  const added: CourseEntry[] = [];
  for (const row of rows) {
    const free = (e: CourseEntry) => e.id === null;
    const match =
      open.find((e) => free(e) && (e.planSlug === row.slug || e.planSlug === titleSlug(row.title))) ??
      open.find((e) => free(e) && codeKey(row.code) !== '' && codeKey(e.code) === codeKey(row.code));
    const own = { ref: row.id, id: row.id, slug: row.slug, title: row.title, sourceUrl: row.sourceUrl };
    if (match) {
      // An outline link means students agreed the row's facts, so they win over the plan.
      // A row without one is only somewhere to hang reviews, and the plan speaks for it.
      const agreed = row.sourceUrl !== null;
      Object.assign(match, own, {
        title: agreed ? row.title : match.title,
        code: agreed ? row.code || match.code : match.code || row.code,
        credits: row.credits ?? match.credits,
        semesters: row.semester ? [row.semester] : match.semesters,
      });
    } else {
      added.push({ ...own, planSlug: null, code: row.code, credits: row.credits, semesters: row.semester ? [row.semester] : [], programs: [], slot: false });
    }
  }
  return [...planned.values(), ...added].sort((a, b) => Number(a.slot) - Number(b.slot) || (a.code || a.title).localeCompare(b.code || b.title));
}
