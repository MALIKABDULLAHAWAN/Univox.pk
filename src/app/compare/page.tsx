import type { Metadata } from 'next';
import Link from 'next/link';
import { Plus, X } from 'lucide-react';
import Avatar from '@/components/Avatar';
import SearchBox from '@/components/SearchBox';
import UncheckedNote from '@/components/UncheckedNote';
import WhatsAppLink from '@/components/WhatsAppLink';
import { formatPkr, getUniversitySummaries, type UniversitySummary } from '@/lib/data';
import { citiesOf, filterUniversities, parseFilters } from '@/lib/filters';
import { shortName } from '@/lib/labels';
import { getSaved } from '@/lib/saved';

export const dynamic = 'force-dynamic';

const MAX = 3;
type Search = { searchParams: Promise<{ u?: string | string[]; q?: string }> };

async function read(searchParams: Search['searchParams']) {
  const { u, q } = await searchParams;
  const all = await getUniversitySummaries();
  const slugs = [...new Set([u ?? []].flat())];
  return { all, q: q?.trim() ?? '', chosen: slugs.flatMap((slug) => all.find((x) => x.slug === slug) ?? []).slice(0, MAX) };
}

export async function generateMetadata(props: Search): Promise<Metadata> {
  const { chosen } = await read(props.searchParams);
  if (chosen.length < 2) return { title: 'Compare · UniVox PK' };
  const title = `${chosen.map((u) => shortName(u.name)).join(' vs ')} · UniVox PK`;
  const description = 'Fees, scholarships and student reviews side by side.';
  return { title, description, openGraph: { title, description } };
}

const link = (list: UniversitySummary[]) => (list.length ? `/compare?${list.map((u) => `u=${u.slug}`).join('&')}` : '/compare');
const none = <span className="text-text-muted">Not listed</span>;

export default async function ComparePage(props: Search) {
  const { all, chosen, q } = await read(props.searchParams);
  const saved = await getSaved();
  const picked = new Set(chosen.map((u) => u.slug));
  const room = chosen.length < MAX;
  const fromSaved = room ? all.filter((u) => saved.slugs.has(u.slug) && !picked.has(u.slug)).slice(0, 8) : [];
  // An empty page is easier to start from a name than from nothing.
  const offers = fromSaved.length || chosen.length ? fromSaved : filterUniversities(all, parseFilters({})).slice(0, 8);
  // Reached only when the search form is submitted, for example with no JavaScript.
  const found = room && q ? filterUniversities(all, parseFilters({ q })).filter((u) => !picked.has(u.slug)).slice(0, 6) : [];

  const several = chosen.length > 1;
  const bestScore = Math.max(...chosen.map((u) => u.score ?? -1));
  const lowestFee = Math.min(...chosen.map((u) => u.minFee ?? Infinity));
  const best = (text: string) => <span className="mt-0.5 block text-xs font-bold text-primary">{text}</span>;
  const feeFor = (u: UniversitySummary, program: string) => u.fees.find((f) => f.program === program)?.amount;
  // A program two or more of them charge for is the fairest comparison, so it gets its own row.
  const shared = [...new Set(chosen.flatMap((u) => u.programs))].filter((p) => several && chosen.filter((u) => u.programs.includes(p)).length > 1).slice(0, 4);

  const rows: [string, (u: UniversitySummary) => React.ReactNode][] = [
    ['Lowest yearly fee, PKR', (u) => (u.minFee === null ? none : (
      <>
        <span className="font-display text-lg font-extrabold">{u.minFee.toLocaleString('en-US')}</span>
        {several && u.minFee === lowestFee && best('Lowest')}
        {!u.feesChecked && <span className="block text-xs text-text-muted">not checked yet</span>}
      </>
    ))],
    ...shared.map((program): [string, (u: UniversitySummary) => React.ReactNode] => [
      `${program}, a year`,
      (u) => {
        const amount = feeFor(u, program);
        return amount === undefined ? none : formatPkr(amount);
      },
    ]),
    ['Student reviews', (u) => (u.reviewCount ? <Link href={`/universities/${u.slug}?tab=reviews`} className="font-bold text-primary">{u.reviewCount}</Link> : <span className="text-text-muted">None yet</span>)],
    ['Score out of 100', (u) => (
      <>
        {u.score === null ? <span className="text-text-muted">No score yet</span> : <span className="font-display text-lg font-extrabold">{u.score}</span>}
        {several && u.score !== null && u.score === bestScore && best('Highest')}
      </>
    )],
    ['Scholarships', (u) => (u.scholarships.length ? u.scholarships.slice(0, 3).map((s) => <span key={s} className="block py-0.5">{s}</span>) : none)],
    ['Type', (u) => u.sector ?? none],
    ['Cities', (u) => citiesOf(u).join(', ')],
  ];

  return (
    <div className="mx-auto max-w-2xl space-y-4 px-4 py-5">
      <div>
        <h1 className="font-display text-3xl font-extrabold">Compare</h1>
        <p className="mt-1 text-sm text-text-muted">{room ? `Add up to ${MAX} universities.` : `That's ${MAX}, the most that fit. Remove one to add another.`}</p>
      </div>

      {room && (
        <div className="space-y-3">
          <SearchBox key={link(chosen)} action="/compare" label="Add a university" placeholder={chosen.length ? 'Add another university' : 'Add a university'} pick="compare" chosen={chosen.map((u) => u.slug)} />
          {found.length > 0 && (
            <div className="scroll-row">
              {found.map((u) => <Link key={u.slug} href={link([...chosen, u])} prefetch={false} className="pill"><Plus className="h-4 w-4" aria-hidden /> {shortName(u.name)}</Link>)}
            </div>
          )}
          {q && !found.length && <p className="text-sm text-text-muted">No university matches “{q}”.</p>}
          {offers.length > 0 && (
            <div>
              <h2 className="mb-2 text-sm font-bold">{fromSaved.length ? 'From your saved list' : 'Or start with one of these'}</h2>
              <div className="scroll-row">
                {offers.map((u) => <Link key={u.slug} href={link([...chosen, u])} prefetch={false} className="pill"><Plus className="h-4 w-4 text-primary" aria-hidden /> {shortName(u.name)}</Link>)}
              </div>
            </div>
          )}
        </div>
      )}

      {chosen.length > 0 && (
        <>
          <table className="card w-full table-fixed border-separate border-spacing-0 text-center text-sm">
            <caption className="sr-only">{chosen.map((u) => u.name).join(', ')} side by side</caption>
            <thead>
              <tr>
                {chosen.map((u) => (
                  <th key={u.id} scope="col" className="p-3 align-top font-normal">
                    <div className="flex flex-col items-center gap-1.5">
                      <Link href={`/universities/${u.slug}`} prefetch={false} className="flex flex-col items-center gap-1.5">
                        <Avatar name={u.name} slug={u.slug} size="md" />
                        <span className="break-words font-display font-extrabold leading-tight">{shortName(u.name)}</span>
                      </Link>
                      <Link href={link(chosen.filter((c) => c.slug !== u.slug))} prefetch={false} aria-label={`Remove ${shortName(u.name)}`} className="inline-flex min-h-11 items-center gap-1 px-2 text-xs font-semibold text-text-muted hover:text-danger">
                        <X className="h-3.5 w-3.5" aria-hidden /> Remove
                      </Link>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            {rows.map(([label, value]) => (
              <tbody key={label}>
                <tr>
                  <th scope="rowgroup" colSpan={chosen.length} className="border-t border-border bg-surface-muted px-3 py-1.5 text-xs font-bold text-text-muted">{label}</th>
                </tr>
                <tr>
                  {chosen.map((u) => <td key={u.id} className="break-words px-2 py-3 align-top">{value(u)}</td>)}
                </tr>
              </tbody>
            ))}
          </table>
          {several && (
            <WhatsAppLink className="w-full" text={`${chosen.map((u) => shortName(u.name)).join(' or ')}? See them side by side:`} path={link(chosen)}>
              Ask a friend on WhatsApp
            </WhatsAppLink>
          )}
          <UncheckedNote />
        </>
      )}
    </div>
  );
}
