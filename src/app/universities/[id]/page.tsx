import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BookOpen, ChevronDown, ExternalLink, PenLine, Scale } from 'lucide-react';
import Avatar from '@/components/Avatar';
import ReviewList from '@/components/ReviewList';
import SaveButton from '@/components/SaveButton';
import TierBadge from '@/components/TierBadge';
import UncheckedNote from '@/components/UncheckedNote';
import WhatsAppLink from '@/components/WhatsAppLink';
import Button from '@/components/ui/Button';
import { formatPkr, getPublishedReviews, getUniversitySummaries } from '@/lib/data';
import { compactPkr, shortName } from '@/lib/labels';
import { prisma } from '@/lib/prisma';
import { MIN_REVIEWS_THRESHOLD } from '@/lib/ranking';
import { getSaved } from '@/lib/saved';

export const dynamic = 'force-dynamic';

const TABS = [
  ['overview', 'About'],
  ['reviews', 'Reviews'],
  ['fees', 'Fees'],
  ['departments', 'Courses'],
] as const;

const LEVELS = [['Bachelor', "Bachelor's"], ['Master', "Master's"], ['Doctorate', 'PhD']] as const;

const card = 'card p-5';
const HEC_LIST = 'https://www.hec.gov.pk/english/universities/pages/recognised.aspx';

/** A long list that opens on tap. */
function Group({ title, count, open, children }: { title: string; count: number; open: boolean; children: React.ReactNode }) {
  if (!count) return null;
  return (
    <details open={open} className="group card">
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-5 py-3 font-bold [&::-webkit-details-marker]:hidden">
        <span className="min-w-0">{title} <span className="font-semibold text-text-muted">{count}</span></span>
        <ChevronDown className="h-5 w-5 shrink-0 transition-transform group-open:rotate-180" aria-hidden />
      </summary>
      <ul className="divide-y divide-border border-t border-border px-5">{children}</ul>
    </details>
  );
}

export async function generateMetadata(props: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await props.params;
  const u = (await getUniversitySummaries()).find((x) => x.slug === id);
  if (!u) return {};
  const title = `${u.name} · UniVox PK`;
  const description = [
    `${u.sector ? `${u.sector} university` : 'University'} in ${u.city}.`,
    u.minFee === null ? '' : `Fees from PKR ${u.minFee.toLocaleString('en-US')} a year${u.feesChecked ? '' : ' (not checked yet)'}.`,
    u.plans.length ? 'Programs, departments and courses.' : '',
    u.reviewCount ? `${u.reviewCount} ${u.reviewCount === 1 ? 'review' : 'reviews'} from verified students.` : 'Be the first student to review it.',
  ].filter(Boolean).join(' ');
  return { title, description, openGraph: { title, description } };
}

export default async function UniversityPage(props: { params: Promise<{ id: string }>; searchParams: Promise<{ tab?: string; dept?: string }> }) {
  const params = await props.params;
  const searchParams = await props.searchParams;
  const summary = (await getUniversitySummaries()).find((u) => u.slug === params.id);
  if (!summary) notFound();
  const university = await prisma.university.findUniqueOrThrow({
    where: { id: summary.id },
    include: {
      fees: { orderBy: { programName: 'asc' } },
      scholarships: true,
      programs: { orderBy: { name: 'asc' }, select: { id: true, slug: true, name: true, level: true, offeredBy: true, catalogueYear: true, _count: { select: { courses: true } } } },
      departments: { orderBy: { name: 'asc' }, include: { _count: { select: { reviews: { where: { status: 'PUBLISHED' } } } } } },
    },
  });
  const saved = await getSaved();
  const short = shortName(summary.name);

  const tab = TABS.find(([id]) => id === searchParams.tab)?.[0] ?? 'overview';
  const base = `/universities/${summary.slug}`;
  const deptQuery = searchParams.dept?.trim().toLowerCase() ?? '';
  const matches = (...texts: (string | null)[]) => deptQuery.split(/\s+/).every((word) => texts.join(' ').toLowerCase().includes(word));
  const plans = university.programs.filter((p) => p._count.courses);
  const listed = university.programs.filter((p) => !p._count.courses && matches(p.name));
  const departments = university.departments.filter((d) => matches(d.name, d.school));
  // Schools and departments that stand on their own come first.
  const schools = [...new Set(departments.map((d) => d.school ?? ''))].sort((a, b) => a.localeCompare(b));
  const unchecked = [
    university.fees.some((f) => !f.lastVerified) && 'Fees',
    university.scholarships.some((s) => !s.sourceUrl) && 'Scholarships',
  ].filter(Boolean).join(' and ').replace('and S', 'and s');
  const facts: [string, string | null][] = [
    ['Type', university.sector],
    ['Main campus', university.city === university.province ? university.city : `${university.city}, ${university.province}`],
    ['Also in', university.campusCities.join(', ')],
  ];
  // A score that does not exist yet is left out, not shown as a dash.
  const stats = [
    [String(summary.reviewCount), summary.reviewCount === 1 ? 'review' : 'reviews'],
    [summary.minFee === null ? '–' : compactPkr(summary.minFee), 'PKR a year'],
    ...(summary.score === null ? [] : [[String(summary.score), 'score out of 100']]),
  ];

  // With no reviews to read, the next best thing is a friend who studies there.
  const ask = (
    <WhatsAppLink text={`Do you study at ${short}, or know someone who does? I'd like to know what it's really like. You can review it here:`} path={`/review/new?university=${summary.slug}`}>
      Ask someone who studies here
    </WhatsAppLink>
  );

  return (
    <div className="mx-auto max-w-2xl space-y-4 px-4 py-5">
      <header className="space-y-4">
        <div className="flex items-center gap-4">
          <Avatar name={summary.name} slug={summary.slug} size="lg" />
          <dl className="grid min-w-0 flex-1 auto-cols-fr grid-flow-col gap-1 text-center">
            {stats.map(([value, label]) => (
              <div key={label} className="flex min-w-0 flex-col-reverse">
                <dt className="text-xs leading-tight text-text-muted">{label}</dt>
                <dd className="font-display text-2xl font-extrabold tracking-tight">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div>
          <h1 className="font-display text-2xl font-extrabold leading-tight">{summary.name}</h1>
          <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-text-muted">
            {summary.city}{summary.sector ? ` · ${summary.sector}` : ''} <TierBadge tier={summary.tier} />
          </p>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Button variant="accent" href={`/review/new?university=${summary.slug}`} className="gap-2 px-3">
            <PenLine className="h-4 w-4" aria-hidden /> Write a review
          </Button>
          <SaveButton universityId={summary.id} slug={summary.slug} initialSaved={saved.slugs.has(summary.slug)} signedIn={saved.signedIn} />
          <Button href={`/compare?u=${summary.slug}`} variant="secondary" className="gap-2 px-3">
            <Scale className="h-4 w-4" aria-hidden /> Compare
          </Button>
          <WhatsAppLink className="px-3" text={`Have a look at ${short} on univox:`} path={base}>WhatsApp</WhatsAppLink>
        </div>
      </header>

      {unchecked && (
        <UncheckedNote>
          <strong>{unchecked} here aren&apos;t checked yet.</strong> Confirm them with the university before you decide.
        </UncheckedNote>
      )}

      <nav aria-label="University sections" className="sticky top-16 z-30 grid grid-cols-4 border-b border-border bg-background">
        {TABS.map(([id, label]) => (
          <Link
            key={id}
            href={`${base}?tab=${id}`}
            prefetch={false}
            scroll={false}
            aria-current={tab === id ? 'page' : undefined}
            className={`flex min-h-12 items-center justify-center border-b-[3px] text-sm font-bold ${tab === id ? 'border-text text-text' : 'border-transparent text-text-muted'}`}
          >
            {label}
          </Link>
        ))}
      </nav>

      {tab === 'overview' && (
        <div className="space-y-4">
          {university.programs.length > 0 && (
            <Link href={`${base}?tab=departments`} scroll={false} prefetch={false} className={`${card} flex items-center gap-3 hover:border-primary`}>
              <BookOpen className="h-6 w-6 shrink-0 text-primary" aria-hidden />
              <span className="min-w-0 text-sm">
                <span className="block font-bold">{plans.length ? 'Courses by semester' : 'Programs offered'}</span>
                <span className="text-text-muted">{plans.length ? `${plans.length} ${plans.length === 1 ? 'program' : 'programs'} so far` : `${university.programs.length} programs listed, courses not added yet`}</span>
              </span>
            </Link>
          )}
          <section className={card}>
            <h2 className="sr-only">About</h2>
            {university.description && <p className="mb-3 leading-relaxed">{university.description}</p>}
            <dl className="divide-y divide-border">
              {facts.map(([label, value]) => value && (
                <div key={label} className="flex justify-between gap-4 py-2 text-sm">
                  <dt className="shrink-0 text-text-muted">{label}</dt>
                  <dd className="text-right font-semibold">{value}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-2 flex flex-wrap gap-x-5">
              {university.websiteUrl && (
                <a href={university.websiteUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-1 text-sm font-bold text-primary">
                  Official website <ExternalLink className="h-3.5 w-3.5" aria-hidden />
                </a>
              )}
              <a href={HEC_LIST} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-1 text-sm font-bold text-primary">
                Check its status with HEC <ExternalLink className="h-3.5 w-3.5" aria-hidden />
              </a>
            </div>
          </section>
          <section className={card}>
            <h2 className="mb-3 font-display text-lg font-extrabold">Score</h2>
            {summary.breakdown ? (
              <ul className="space-y-4">
                {[
                  ['Cost (30%)', summary.breakdown.cost],
                  ['Student reviews (35%)', summary.breakdown.reviews],
                  ['Scholarships (15%)', summary.breakdown.scholarships],
                  ['Facilities (20%)', summary.breakdown.infrastructure],
                ].map(([label, value]) => (
                  <li key={label as string}>
                    <div className="flex justify-between text-sm">
                      <span>{label}</span>
                      <span className="font-bold">{value}/100</span>
                    </div>
                    <div className="h-2.5 overflow-hidden rounded-full bg-surface-muted">
                      <div className="h-full rounded-full bg-primary" style={{ width: `${value}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-text-muted">No score yet. It appears once {MIN_REVIEWS_THRESHOLD} verified students have reviewed, if a fee is listed.</p>
            )}
            <Link href="/rankings/method" prefetch={false} className="mt-2 inline-flex min-h-11 items-center text-sm font-bold text-primary">How scores work</Link>
          </section>
        </div>
      )}

      {tab === 'reviews' && (
        <ReviewList reviews={await getPublishedReviews({ universityId: summary.id }, { take: 100 })} writeHref={`/review/new?university=${summary.slug}`} ask={ask} />
      )}

      {tab === 'fees' && (
        <div className="space-y-4">
          <section className={card}>
            <h2 className="font-display text-lg font-extrabold">Program fees</h2>
            {!university.fees.length && <p className="mt-2 text-sm text-text-muted">No fee listed yet. We add one only when the university publishes it.</p>}
            <ul className="divide-y divide-border">
              {university.fees.map((fee) => (
                <li key={fee.id} className="py-4">
                  <div className="font-semibold">{fee.programName}</div>
                  <div className="font-display text-xl font-extrabold">{formatPkr(fee.amount)} <span className="text-sm font-semibold text-text-muted">a year</span></div>
                  {fee.academicYear && <div className="text-sm font-semibold">{fee.academicYear}</div>}
                  {fee.note && (
                    <details className="text-sm text-text-muted">
                      <summary className="flex min-h-11 cursor-pointer items-center font-bold text-primary">What it covers</summary>
                      <p>{fee.note}</p>
                    </details>
                  )}
                  <div className="text-xs text-text-muted">
                    {fee.lastVerified
                      ? `Last checked ${fee.lastVerified.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}`
                      : 'Not checked against the official schedule'}
                  </div>
                  {fee.sourceUrl && (
                    <a href={fee.sourceUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-1 text-sm font-bold text-primary">
                      Check on the university site <ExternalLink className="h-3.5 w-3.5" aria-hidden />
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </section>
          <section className={card}>
            <h2 className="font-display text-lg font-extrabold">Scholarships</h2>
            {university.scholarships.some((s) => !s.sourceUrl) && <p className="mb-3 text-xs text-text-muted">Not checked with the university. Confirm before you rely on one.</p>}
            {!university.scholarships.length && <p className="text-sm text-text-muted">None listed yet.</p>}
            <ul className="space-y-3">
              {university.scholarships.map((s) => (
                <li key={s.id}>
                  <div className="font-semibold">{s.title}</div>
                  <div className="text-sm text-text-muted">{s.coverage}</div>
                  {s.sourceUrl && (
                    <a href={s.sourceUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-1 text-sm font-bold text-primary">
                      Read it on the university site <ExternalLink className="h-3.5 w-3.5" aria-hidden />
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}

      {tab === 'departments' && (
        <div className="space-y-3">
          {(university.programs.length > 0 || university.departments.length > 0) && (
          <form action={base} method="get" className="flex gap-2">
            <input type="hidden" name="tab" value="departments" />
            <input name="dept" defaultValue={searchParams.dept} aria-label="Search programs and departments" placeholder="e.g. Computer Science" className="field min-w-0 flex-1" />
            <Button type="submit" variant="secondary">Search</Button>
          </form>
          )}
          {departments.length > 0 && <h2 className="font-display text-lg font-extrabold">Departments</h2>}
          {departments.length > 0 && <p className="text-sm text-text-muted">Open a department to see its courses semester by semester.</p>}
          {schools.map((school) => (
            <Group key={school} title={school || (schools.length > 1 ? 'Schools and departments' : 'All departments')} count={departments.filter((d) => (d.school ?? '') === school).length} open={Boolean(deptQuery) || schools.length === 1 || !school}>
              {departments.filter((d) => (d.school ?? '') === school).map((d) => (
                <li key={d.id}>
                  <Link href={`${base}/departments/${d.slug}`} prefetch={false} className="flex min-h-12 flex-col justify-center py-2.5 hover:text-primary">
                    <span className="font-semibold leading-snug">{d.name}</span>
                    {d._count.reviews > 0 && <span className="text-xs text-text-muted">{d._count.reviews} verified {d._count.reviews === 1 ? 'review' : 'reviews'}</span>}
                  </Link>
                </li>
              ))}
            </Group>
          ))}
          <h2 className="pt-2 font-display text-lg font-extrabold">Study plans by program</h2>
          {!plans.length && <p className={`${card} text-sm text-text-muted`}>Not added yet. We add a program only from the university&apos;s own plan of study.</p>}
          {plans.filter((p) => matches(p.name)).map((p) => (
            <Link key={p.id} href={`${base}/programs/${p.slug}`} prefetch={false} className={`${card} block hover:border-primary`}>
              <h3 className="font-semibold">{p.name}</h3>
              <p className="text-xs text-text-muted">{[p.offeredBy, p.catalogueYear].filter(Boolean).join(' · ') || 'See every semester'}</p>
            </Link>
          ))}

          {listed.length > 0 && (
            <>
              <h2 className="pt-2 font-display text-lg font-extrabold">{plans.length ? 'Other programs offered' : 'Programs offered'}</h2>
              <p className="text-sm text-text-muted">Listed by the university. Their courses by semester aren&apos;t added yet.</p>
              {LEVELS.map(([level, label]) => (
                <Group key={level} title={label} count={listed.filter((p) => p.level === level).length} open={Boolean(deptQuery) || level === 'Bachelor'}>
                  {listed.filter((p) => p.level === level).map((p) => (
                    <li key={p.id} className="py-2.5">
                      <span className="block font-semibold leading-snug">{p.name}</span>
                      {p.offeredBy && <span className="block text-xs text-text-muted">{p.offeredBy}</span>}
                    </li>
                  ))}
                </Group>
              ))}
            </>
          )}

        </div>
      )}
    </div>
  );
}
