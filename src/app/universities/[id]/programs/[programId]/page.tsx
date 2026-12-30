import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { ExternalLink } from 'lucide-react';
import { isElectiveSlot, offersProgram, titleSlug } from '@/lib/plan-courses';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ id: string; programId: string }> };

const getProgram = cache((university: string, slug: string) =>
  prisma.program.findFirst({
    where: { slug, university: { slug: university } },
    include: {
      university: { select: { name: true, slug: true, departments: { select: { name: true, school: true, slug: true } } } },
      courses: { orderBy: [{ semester: 'asc' }, { position: 'asc' }] },
    },
  })
);

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { id, programId } = await props.params;
  const program = await getProgram(id, programId);
  return { title: program ? `${program.name}, ${program.university.name} · UniVox PK` : 'UniVox PK' };
}

export default async function ProgramPage(props: Props) {
  const { id, programId } = await props.params;
  const program = await getProgram(id, programId);
  if (!program) notFound();
  const semesters = [...new Set(program.courses.map((c) => c.semester))];
  // Reviews live on a department's course, so a plan no department claims has nowhere to link.
  const department =
    program.level === 'Bachelor'
      ? program.university.departments.filter((d) => offersProgram(d, program)).sort((a, b) => b.name.length - a.name.length)[0]
      : undefined;
  const checked = program.checkedOn.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

  return (
    <div className="mx-auto max-w-2xl space-y-4 px-4 py-5">
      <nav aria-label="Breadcrumb" className="text-sm">
        <Link href={`/universities/${program.university.slug}?tab=departments`} className="inline-flex min-h-11 items-center font-bold text-primary">
          {program.university.name}
        </Link>
      </nav>
      <header className="space-y-2">
        <h1 className="font-display text-2xl font-extrabold leading-tight">{program.name}</h1>
        <p className="text-sm text-text-muted">
          {[program.offeredBy, program.catalogueYear, program.totalCredits && `${program.totalCredits} credit hours`].filter(Boolean).join(' · ')}
        </p>
        {program.note && <p className="text-sm">{program.note}</p>}
        {department && <p className="text-sm font-semibold">Open a course to read or write its reviews.</p>}
        <p className="text-xs text-text-muted">Read on the university&apos;s site on {checked}. Plans change, so confirm yours with your department.</p>
        <a href={program.sourceUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-1 text-sm font-bold text-primary">
          {semesters.length ? 'Official plan of study' : 'On the university site'} <ExternalLink className="h-3.5 w-3.5" aria-hidden />
        </a>
      </header>

      {!semesters.length && <p className="card p-5 text-sm text-text-muted">The courses for this program aren&apos;t added yet.</p>}

      {semesters.length > 1 && (
        <nav aria-label="Semesters" className="scroll-row">
          {semesters.map((n) => <a key={n} href={`#semester-${n}`} className="pill">Semester {n}</a>)}
        </nav>
      )}

      {semesters.map((n) => (
        <section key={n} id={`semester-${n}`} className="card scroll-mt-20 p-5">
          <h2 className="mb-2 font-display text-lg font-extrabold">Semester {n}</h2>
          <ul className="divide-y divide-border">
            {program.courses.filter((c) => c.semester === n).map((c) => {
              const row = (
                <>
                  <span className="min-w-0">
                    <span className="block font-semibold leading-snug">{c.title}</span>
                    {c.code && <span className="block text-xs text-text-muted">{c.code}</span>}
                  </span>
                  {c.credits && <span className="shrink-0 pt-0.5 text-sm text-text-muted">{c.credits} cr</span>}
                </>
              );
              const layout = 'flex items-start justify-between gap-4 py-2.5';
              return (
                <li key={c.id}>
                  {department && !isElectiveSlot(c.title) ? (
                    <Link href={`/universities/${program.university.slug}/departments/${department.slug}/courses/${titleSlug(c.title)}`} prefetch={false} className={`${layout} hover:text-primary`}>
                      {row}
                    </Link>
                  ) : (
                    <div className={layout}>{row}</div>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
