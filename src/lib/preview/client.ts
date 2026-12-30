// Preview branch only: answers the read queries the screens make, from the starting data.
import data from './data.json';
import { demoState } from './demo';

/* eslint-disable @typescript-eslint/no-explicit-any */
type Row = Record<string, any>;
const d = data as unknown as Record<string, Row[]>;
const of = (rows: Row[], key: string, id: string) => rows.filter((r) => r[key] === id);
const byName = (a: Row, b: Row) => String(a.name ?? a.title ?? a.programName).localeCompare(String(b.name ?? b.title ?? b.programName));

const universities: Row[] = d.universities.map((u) => ({ ...u, reviews: [] }));
const uni = new Map(universities.map((u) => [u.id, u]));
const programs: Row[] = d.programs.map((p) => ({ ...p, checkedOn: new Date(p.checkedOn), university: uni.get(p.universityId) })).sort(byName);
const prog = new Map(programs.map((p) => [p.id, p]));
const programCourses: Row[] = d.programCourses.map((c) => ({ ...c, program: prog.get(c.programId) }));
for (const p of programs) p.courses = of(programCourses, 'programId', p.id).sort((a, b) => a.semester - b.semester || a.position - b.position);
for (const u of universities) {
  u.fees = of(d.fees, 'universityId', u.id).map((f) => ({ ...f, lastVerified: f.lastVerified ? new Date(f.lastVerified) : null })).sort(byName);
  u.scholarships = of(d.scholarships, 'universityId', u.id);
  u.programs = of(programs, 'universityId', u.id);
  u.departments = of(d.departments, 'universityId', u.id).map((x): Row => ({ ...x, university: u, _count: { reviews: 0 }, instructors: [], courses: of(d.courses, 'departmentId', x.id).map((c) => ({ ...c, _count: { reviews: 0 } })) })).sort(byName);
}

function matches(where: any, row: any): boolean {
  if (!where) return true;
  return Object.entries(where).every(([key, want]: [string, any]) => {
    if (key === 'AND') return want.every((w: any) => matches(w, row));
    if (key === 'OR') return want.some((w: any) => matches(w, row));
    const value = row?.[key];
    if (want && typeof want === 'object') {
      if ('contains' in want) return String(value ?? '').toLowerCase().includes(want.contains.toLowerCase());
      return matches(want, value);
    }
    return value === want;
  });
}
const table = (rows: Row[]) => ({
  findMany: async ({ where, take }: any = {}) => rows.filter((r) => matches(where, r)).slice(0, take ?? rows.length),
  findFirst: async ({ where }: any) => rows.find((r) => matches(where, r)) ?? null,
  findUnique: async ({ where }: any) => rows.find((r) => matches(where, r)) ?? null,
  findUniqueOrThrow: async ({ where }: any) => rows.find((r) => matches(where, r))!,
});
const departments = universities.flatMap((u) => u.departments);

const client = {
  university: table([...universities].sort(byName)),
  program: table(programs),
  programCourse: table([...programCourses].sort(byName)),
  department: table(departments),
  course: table(departments.flatMap((x: Row) => x.courses.map((c: Row) => ({ ...c, department: x })))),
  review: { findMany: async () => [], findUnique: async () => null },
  savedUniversity: { findMany: async () => [] },
  affiliation: {
    findMany: async () => [],
    findUnique: async () => ((await demoState()) === 'card' ? { status: 'PENDING', method: 'MODERATOR' } : null),
  },
};
export default client;
