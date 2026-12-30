/** Finds degree programs and the courses inside them, for the search box and the results page. */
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

  // Each word may name the subject or the university, but one has to name the subject.
  const [programs, courses] = await Promise.all([
    prisma.program.findMany({
      where: {
        AND: [
          ...words.map((w) => ({ OR: [{ name: has(w) }, { university: { name: has(w) } }] })),
          { OR: words.map((w) => ({ name: has(w) })) },
        ],
      },
      select: { name: true, slug: true, university },
      orderBy: { name: 'asc' },
      take,
    }),
    prisma.programCourse.findMany({
      where: {
        AND: [
          ...words.map((w) => ({ OR: [{ title: has(w) }, { code: has(w) }, { program: { university: { name: has(w) } } }] })),
          { OR: words.flatMap((w) => [{ title: has(w) }, { code: has(w) }]) },
        ],
      },
      select: { title: true, code: true, semester: true, program: { select: { name: true, slug: true, university } } },
      orderBy: [{ title: 'asc' }, { programId: 'asc' }],
      take: 60,
    }),
  ]);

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
      .map((c) => ({
        title: c.title,
        code: c.code,
        program: c.program.name,
        university: c.program.university.name,
        semester: c.semester,
        href: `/universities/${c.program.university.slug}/programs/${c.program.slug}#semester-${c.semester}`,
      })),
  };
}
