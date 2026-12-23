/** Loads universities.json into the database. Safe to repeat on every deploy. */
import { readFileSync } from 'node:fs';
import type { PrismaClient } from '@prisma/client';

export type DirectoryFee = {
  program: string;
  /** PKR for one year. */
  amount: number;
  year: string;
  note?: string;
  source: string;
  checked: string;
};

export type DirectoryEntry = {
  slug: string;
  name: string;
  hecName: string;
  city: string;
  province: string;
  sector: 'Public' | 'Private';
  campusCities?: string[];
  websiteUrl: string | null;
  /** Null leaves the domains that seed.ts sets. */
  emailDomains: string[] | null;
  description?: string;
  /** Present only once the university's own schedule has been read. */
  fees?: DirectoryFee[];
  scholarships?: { title: string; coverage: string; source: string }[];
};

export function loadDirectory(): DirectoryEntry[] {
  return JSON.parse(readFileSync(new URL('./universities.json', import.meta.url), 'utf8')).universities;
}

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/**
 * Adds missing universities and corrects the listed facts of existing ones.
 * It never removes a university, and never touches accounts, reviews or
 * verifications. Fees and scholarships are replaced only where the file has
 * checked ones, because an unchecked figure must not stay beside a checked one.
 */
export async function syncDirectory(prisma: PrismaClient, entries: DirectoryEntry[]) {
  const facts = (e: DirectoryEntry) => ({
    name: e.name,
    city: e.city,
    province: e.province,
    sector: e.sector,
    campusCities: e.campusCities ?? [],
    // Keep an address already on file when no working one was confirmed.
    ...(e.websiteUrl ? { websiteUrl: e.websiteUrl } : {}),
    ...(e.emailDomains ? { emailDomains: e.emailDomains } : {}),
    ...(e.description ? { description: e.description } : {}),
  });

  const before = new Set((await prisma.university.findMany({ select: { slug: true } })).map((u) => u.slug));
  const { count } = await prisma.university.createMany({
    data: entries.filter((e) => !before.has(e.slug)).map((e) => ({ slug: e.slug, ...facts(e) })),
  });

  const current = new Map(
    (await prisma.university.findMany({ include: { fees: true, scholarships: true } })).map((u) => [u.slug, u])
  );
  let corrected = 0;
  for (const entry of entries) {
    const row = current.get(entry.slug)!;
    const wanted = facts(entry);
    if (Object.entries(wanted).some(([key, value]) => !same(row[key as keyof typeof row], value))) {
      await prisma.university.update({ where: { id: row.id }, data: { ...wanted, lastUpdated: new Date() } });
      corrected++;
    }

    if (entry.fees?.length) {
      const fees = entry.fees.map((f) => ({
        universityId: row.id,
        programName: f.program,
        amount: f.amount,
        period: 'YEAR',
        academicYear: f.year,
        note: f.note ?? null,
        sourceUrl: f.source,
        lastVerified: new Date(f.checked),
      }));
      const key = (f: { programName: string; amount: number; academicYear: string | null; note: string | null; sourceUrl: string | null; lastVerified: Date | null }) =>
        JSON.stringify([f.programName, f.amount, f.academicYear, f.note, f.sourceUrl, f.lastVerified]);
      if (!same(row.fees.map(key).sort(), fees.map(key).sort())) {
        await prisma.$transaction([
          prisma.fee.deleteMany({ where: { universityId: row.id } }),
          prisma.fee.createMany({ data: fees }),
        ]);
      }
    }

    if (entry.scholarships?.length) {
      const scholarships = entry.scholarships.map((s) => ({ universityId: row.id, title: s.title, coverage: s.coverage, sourceUrl: s.source }));
      const key = (s: { title: string; coverage: string | null; sourceUrl: string | null }) => JSON.stringify([s.title, s.coverage, s.sourceUrl]);
      if (!same(row.scholarships.map(key).sort(), scholarships.map(key).sort())) {
        await prisma.$transaction([
          prisma.scholarship.deleteMany({ where: { universityId: row.id } }),
          prisma.scholarship.createMany({ data: scholarships }),
        ]);
      }
    }
  }
  console.log(`Directory: ${entries.length} universities, ${count} added, ${corrected} corrected.`);
}
