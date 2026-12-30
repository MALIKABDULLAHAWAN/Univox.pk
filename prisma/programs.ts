/** Loads the plans of study in prisma/programs/*.json. Safe to repeat on every deploy. */
import { createHash, randomUUID } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import type { Prisma, PrismaClient } from '@prisma/client';

/** Code, title and credits as the university prints them. */
export type PlannedCourse = { code: string | null; title: string; credits: string | null };

export type ProgramEntry = {
  slug: string;
  name: string;
  level: 'Bachelor' | 'Master' | 'Doctorate';
  offeredBy?: string | null;
  catalogueYear: string | null;
  totalCredits: number | null;
  note?: string | null;
  source: string;
  checked: string;
  /** Empty for a program the university offers whose plan has not been read. */
  semesters: { semester: number; courses: PlannedCourse[] }[];
};

export type UniversityPrograms = { university: string; programs: ProgramEntry[] };

const FOLDER = new URL('./programs/', import.meta.url);

export function loadPrograms(): UniversityPrograms[] {
  if (!existsSync(FOLDER)) return [];
  return readdirSync(FOLDER)
    .filter((file) => file.endsWith('.json'))
    .sort()
    .map((file) => JSON.parse(readFileSync(new URL(file, FOLDER), 'utf8')));
}

/**
 * Adds and corrects programs. Only rows that came from these files are written:
 * departments, reviewed courses, reviews and accounts are never touched.
 */
export async function syncPrograms(prisma: PrismaClient, entries: UniversityPrograms[]) {
  const universities = new Map(
    (
      await prisma.university.findMany({
        where: { slug: { in: entries.map((e) => e.university) } },
        select: { id: true, slug: true, programs: { select: { id: true, slug: true, contentHash: true, _count: { select: { courses: true } } } } },
      })
    ).map((u) => [u.slug, u])
  );

  let written = 0;
  for (const entry of entries) {
    const university = universities.get(entry.university);
    if (!university) throw new Error(`prisma/programs names an unknown university: ${entry.university}`);
    const stored = new Map(university.programs.map((p) => [p.slug, p.contentHash]));
    const added: Prisma.ProgramCreateManyInput[] = [];
    const addedCourses: Prisma.ProgramCourseCreateManyInput[] = [];

    // A name without a plan goes once the file has the plan under its own name.
    const inFile = new Set(entry.programs.map((p) => p.slug));
    const outdated = university.programs.filter((p) => !p._count.courses && !inFile.has(p.slug)).map((p) => p.id);
    if (outdated.length) await prisma.program.deleteMany({ where: { id: { in: outdated } } });

    for (const program of entry.programs) {
      const contentHash = createHash('sha256').update(JSON.stringify(program)).digest('hex');
      if (stored.get(program.slug) === contentHash) continue;

      const facts = {
        name: program.name,
        level: program.level,
        offeredBy: program.offeredBy ?? null,
        catalogueYear: program.catalogueYear,
        totalCredits: program.totalCredits,
        note: program.note ?? null,
        sourceUrl: program.source,
        checkedOn: new Date(program.checked),
        contentHash,
      };
      const courses = program.semesters.flatMap(({ semester, courses }) =>
        courses.map((course, position) => ({ semester, position, code: course.code, title: course.title, credits: course.credits }))
      );
      if (!stored.has(program.slug)) {
        const id = randomUUID();
        added.push({ id, universityId: university.id, slug: program.slug, ...facts });
        addedCourses.push(...courses.map((course) => ({ programId: id, ...course })));
        continue;
      }
      const key = { universityId_slug: { universityId: university.id, slug: program.slug } };
      // One transaction, so a page never shows half a plan.
      await prisma.program.update({
        where: key,
        data: { ...facts, courses: { deleteMany: {}, createMany: { data: courses } } },
      });
      written++;
    }
    // New programs go in together: a deploy reaches the database from far away, so each trip counts.
    if (added.length) {
      await prisma.$transaction([
        prisma.program.createMany({ data: added }),
        prisma.programCourse.createMany({ data: addedCourses }),
      ]);
      written += added.length;
    }
  }
  const total = entries.reduce((sum, e) => sum + e.programs.length, 0);
  const plans = entries.reduce((sum, e) => sum + e.programs.filter((p) => p.semesters.length).length, 0);
  console.log(`Programs: ${total} in the files, ${plans} with courses by semester, ${written} written.`);
}
