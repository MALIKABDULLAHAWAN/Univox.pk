/** Loads the departments in prisma/departments/*.json. Safe to repeat on every deploy. */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import type { PrismaClient } from '@prisma/client';

export type DepartmentEntry = {
  slug: string;
  name: string;
  /** The school, faculty or campus it belongs to, when the university says. */
  school: string | null;
  source: string;
};

export type UniversityDepartments = { university: string; checked: string; departments: DepartmentEntry[] };

const FOLDER = new URL('./departments/', import.meta.url);

export function loadDepartments(): UniversityDepartments[] {
  if (!existsSync(FOLDER)) return [];
  return readdirSync(FOLDER)
    .filter((file) => file.endsWith('.json'))
    .sort()
    .map((file) => JSON.parse(readFileSync(new URL(file, FOLDER), 'utf8')));
}

/** Adds and corrects departments. It never removes one, because reviews can point to it. */
export async function syncDepartments(prisma: PrismaClient, entries: UniversityDepartments[]) {
  const universities = new Map(
    (
      await prisma.university.findMany({
        where: { slug: { in: entries.map((e) => e.university) } },
        select: { id: true, slug: true, departments: true },
      })
    ).map((u) => [u.slug, u])
  );

  let written = 0;
  for (const entry of entries) {
    const university = universities.get(entry.university);
    if (!university) throw new Error(`prisma/departments names an unknown university: ${entry.university}`);
    const stored = new Map(university.departments.map((d) => [d.slug, d]));
    const facts = (d: DepartmentEntry) => ({ name: d.name, school: d.school, sourceUrl: d.source });

    const { count } = await prisma.department.createMany({
      data: entry.departments.filter((d) => !stored.has(d.slug)).map((d) => ({ universityId: university.id, slug: d.slug, ...facts(d) })),
    });
    written += count;
    for (const d of entry.departments) {
      const row = stored.get(d.slug);
      if (!row || (row.name === d.name && row.school === d.school && row.sourceUrl === d.source)) continue;
      await prisma.department.update({ where: { id: row.id }, data: facts(d) });
      written++;
    }
  }
  const total = entries.reduce((sum, e) => sum + e.departments.length, 0);
  console.log(`Departments: ${total} in the files, ${written} written.`);
}
