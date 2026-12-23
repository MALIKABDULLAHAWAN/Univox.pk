/** Loads the plans of study in prisma/programs/*.json. Safe to repeat on every deploy. */
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import type { PrismaClient } from '@prisma/client';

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
        select: { id: true, slug: true, programs: { select: { slug: true, contentHash: true } } },
      })
    ).map((u) => [u.slug, u])
  );

  let written = 0;
  for (const entry of entries) {
    const university = universities.get(entry.university);
    if (!university) throw new Error(`prisma/programs names an unknown university: ${entry.university}`);
    const stored = new Map(university.programs.map((p) => [p.slug, p.contentHash]));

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
      const key = { universityId_slug: { universityId: university.id, slug: program.slug } };
      // One transaction, so a page never shows half a plan.
      await prisma.program.upsert({
        where: key,
        create: { universityId: university.id, slug: program.slug, ...facts, courses: { createMany: { data: courses } } },
        update: { ...facts, courses: { deleteMany: {}, createMany: { data: courses } } },
      });
      written++;
    }
  }
  const total = entries.reduce((sum, e) => sum + e.programs.length, 0);
  console.log(`Programs: ${total} in the files, ${written} written.`);
}
