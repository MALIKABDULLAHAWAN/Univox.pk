import type { Metadata } from 'next';
import UniversityCard from '@/components/UniversityCard';
import UncheckedNote from '@/components/UncheckedNote';
import SearchBox from '@/components/SearchBox';
import WhatsAppLink from '@/components/WhatsAppLink';
import Button from '@/components/ui/Button';
import { getUniversitySummaries } from '@/lib/data';
import { shortName } from '@/lib/labels';
import { getSaved } from '@/lib/saved';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Saved · UniVox PK' };

export default async function SavedPage() {
  const { signedIn, slugs } = await getSaved();
  const bySlug = new Map((await getUniversitySummaries()).map((u) => [u.slug, u]));
  const saved = [...slugs].flatMap((slug) => bySlug.get(slug) ?? []);
  const compare = `/compare?${saved.slice(0, 3).map((u) => `u=${u.slug}`).join('&')}`;

  return (
    <div className="mx-auto max-w-[1080px] space-y-4 px-4 py-5">
      <div>
        <h1 className="font-display text-3xl font-semibold">Saved</h1>
        <p className="mt-1 text-sm text-text-muted">
          {signedIn ? 'Kept in your account.' : 'Kept on this phone or computer, with no account.'}
        </p>
      </div>
      {saved.length ? (
        <>
          <div className="grid grid-cols-2 gap-2 sm:flex">
            <Button href={compare} className="gap-2 px-3">
              Compare {saved.length > 1 ? Math.min(saved.length, 3) : ''}
            </Button>
            <WhatsAppLink className="px-3" text={`My university shortlist: ${saved.slice(0, 3).map((u) => shortName(u.name)).join(', ')}. What do you think?`} path={compare}>
              Ask a friend
            </WhatsAppLink>
          </div>
          <UncheckedNote />
          <div className="border-t border-border md:grid md:grid-cols-2 md:gap-x-10">
            {saved.map((u) => <UniversityCard key={u.id} university={u} saved signedIn={signedIn} />)}
          </div>
        </>
      ) : (
        <div className="space-y-3">
          <h2 className="font-display text-xl font-semibold">Nothing saved yet</h2>
          <p className="text-sm text-text-muted">Choose Save on any university to list it here and compare it.</p>
          <SearchBox action="/universities" label="Find a university" placeholder="Find a university" />
        </div>
      )}
    </div>
  );
}
