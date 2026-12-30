/** Turns a department's study plans into the courses a student browses. Free of the database so it can be tested. */
import { codeKey, courseKey, titleKey } from './contribution-rules.ts';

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
  /** Addresses of the other spellings the plans use for this course. */
  aliases: string[];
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

/** The department whose courses a plan's entries open, if any claims it. */
export function planDepartment<D extends { name: string; school: string | null }>(departments: D[], program: { name: string; offeredBy: string | null; level: string }): D | undefined {
  // Reviews live on a department's course, and the eight semesters are a Bachelor's degree.
  if (program.level !== 'Bachelor') return undefined;
  // The most exact name first; between campuses of one name, the one the plan names first.
  const offeredBy = program.offeredBy ? words(program.offeredBy) : '';
  return departments
    .filter((d) => offersProgram(d, program, departments))
    .sort((a, b) => untagged(b.name).length - untagged(a.name).length || firstNamed(offeredBy, a) - firstNamed(offeredBy, b) || b.name.length - a.name.length)[0];
}

/** How early a plan mentions a department's campus or school. */
function firstNamed(offeredBy: string, department: { name: string; school: string | null }): number {
  const marks = [campusTag(department.name)?.[2].split(',').pop(), /\(([A-Z]{3,})\)/.exec(department.school ?? '')?.[1]];
  const found = marks.flatMap((mark) => (mark && offeredBy.includes(words(mark)) ? [offeredBy.indexOf(words(mark))] : []));
  return found.length ? Math.min(...found) : offeredBy.length;
}

/** "Department of Computer Science (E-8 Campus)" and "…Science, E-8 Campus" are one name. */
const words = (text: string) => ` ${titleKey(text)} `;

/** "BS Computer Science" and "Department of Computer Science" both come to "computer science". */
const subject = (name: string) =>
  titleKey(name.replace(/\(.*?\)/g, ' '))
    .replace(/^(bs|bsc|be|b e|b sc|bachelor of science in|bachelor of science|bachelor of|bachelor in) /, '')
    .replace(/^(department of|institute of) /, '');

/** "Department of Energy Engineering (KSK)" is that department, at the campus KSK. */
const campusTag = (name: string) => /^(.*?)\s*\(([^()]*)\)$/.exec(name);

/** "Computer Science (Peshawar)" and "Computer Science (Nowshera)" share this. */
const untagged = (name: string) => titleKey(campusTag(name)?.[1] ?? name);

/** A school as a plan may write it: in full, without its short form, or by the short form alone. */
function namesSchool(offeredBy: string, school: string): boolean {
  const short = /\(([A-Z]{3,})\)/.exec(school)?.[1];
  return offeredBy.includes(words(school)) || (short !== undefined && (offeredBy.includes(words(school.replace(`(${short})`, ''))) || offeredBy.includes(words(short))));
}

/**
 * A program belongs to a department when the plan names it. A plan that names
 * only a school, or nothing, belongs to the department with the very same
 * subject. A campus written after a department's name must be in the plan too,
 * unless `all`, the university's departments, has no other of that name.
 * Anything less certain is left out rather than guessed.
 */
export function offersProgram(
  department: { name: string; school: string | null },
  program: { name: string; offeredBy: string | null },
  all: { name: string }[] = []
): boolean {
  const offeredBy = program.offeredBy ? words(program.offeredBy) : '';
  if (offeredBy.includes(words(department.name))) return true;
  const tag = campusTag(department.name);
  if (tag && offeredBy.includes(words(tag[1]))) {
    // "Health Sciences Campus, Islamabad" is in Islamabad; "Islamabad E-8 Campus" is one place.
    const place = words(tag[2].split(',').pop()!);
    // A school stands in for the place only when it is a campus, not a faculty with several.
    const campus = department.school !== null && /campus/i.test(department.school) ? department.school : null;
    if (offeredBy.includes(place) || (campus !== null && namesSchool(offeredBy, campus))) return true;
    if (offeredBy === words(tag[1]) && all.filter((d) => untagged(d.name) === untagged(department.name)).length === 1) return true;
  }
  if (subject(program.name) !== subject(department.name)) return false;
  return !offeredBy || (department.school !== null && namesSchool(offeredBy, department.school));
}

/** A plan's own course number, or nothing for "CS-4XX" and other blanks. */
const courseNumber = (code: string | null) => {
  const key = codeKey((code ?? '').split(/[,/+&]/)[0]);
  return /\d$|\d\d[a-z]$/i.test(key) ? key : '';
};

/** "Nanotech" and "Nanotechnology": the same words, one of them cut short. */
const shortened = (a: string, b: string) => {
  const x = courseKey(a).split(' ');
  const y = courseKey(b).split(' ');
  return x.length === y.length && x.every((w, i) => w === y[i] || (Math.min(w.length, y[i].length) >= 5 && (w.startsWith(y[i]) || y[i].startsWith(w))));
};

/** A title without the notes plans add to it, and with one spelling of the Quran courses. */
const plainKey = (title: string) =>
  title
    .toLowerCase()
    .replace(/information (and|&) communication technolog(y|ies)/g, 'ict')
    .replace(/\([^()]*\b(ict|muslims?|religious education|quantitative reasoning|social science|theory)\b[^()]*\)/g, ' ')
    .replace(/^(\s*islamic studies)\s*\/.*$/, '$1')
    .split('/')
    .map((part) => courseKey(part).replace(/\bf(ehm|ahm|eham)(ul| e| ul)? quran\b/, 'fehm quran'))
    .sort()
    .join(' / ');

/** One entry per course, however many of the department's programs teach it. */
export function mergeCourses(programs: PlanProgram[], rows: ListedRow[]): CourseEntry[] {
  const planned = new Map<string, CourseEntry>();
  const numbered = new Map<string, CourseEntry[]>();
  for (const program of programs) {
    for (const course of program.courses) {
      const slug = titleSlug(course.title);
      if (!slug) continue;
      const key = courseKey(course.title);
      const number = courseNumber(course.code);
      let entry = planned.get(key) ?? numbered.get(number)?.find((e) => shortened(e.title, course.title) || plainKey(e.title) === plainKey(course.title));
      if (!entry) {
        const slot = isElectiveSlot(course.title);
        entry = { ref: PLAN_REF + slug, id: null, slug, planSlug: slug, aliases: [], code: course.code ?? '', title: course.title, credits: course.credits, sourceUrl: null, semesters: [], programs: [], slot };
        planned.set(key, entry);
        if (number) numbered.set(number, [...(numbered.get(number) ?? []), entry]);
      }
      if (slug !== entry.slug && !entry.aliases.includes(slug)) entry.aliases.push(slug);
      if (!entry.semesters.includes(course.semester)) entry.semesters.push(course.semester);
      if (!entry.programs.includes(program.name)) entry.programs.push(program.name);
    }
  }

  const open = [...planned.values()].filter((e) => !e.slot);
  const added: CourseEntry[] = [];
  for (const row of rows) {
    const free = (e: CourseEntry) => e.id === null;
    const named = (e: CourseEntry, slug: string) => e.planSlug === slug || e.aliases.includes(slug);
    const match =
      open.find((e) => free(e) && (named(e, row.slug) || named(e, titleSlug(row.title)))) ??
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
      added.push({ ...own, planSlug: null, aliases: [], code: row.code, credits: row.credits, semesters: row.semester ? [row.semester] : [], programs: [], slot: false });
    }
  }
  return [...planned.values(), ...added].sort((a, b) => Number(a.slot) - Number(b.slot) || (a.code || a.title).localeCompare(b.code || b.title));
}
