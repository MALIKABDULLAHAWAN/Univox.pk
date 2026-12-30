import type { Metadata } from 'next';
import { Bookmark, Scale } from 'lucide-react';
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
        <h1 className="font-display text-3xl font-extrabold">Saved</h1>
        <p className="mt-1 text-sm text-text-muted">
          {signedIn ? 'Kept in your account.' : 'Kept on this phone or computer, with no account.'}
        </p>
      </div>
      {saved.length ? (
        <>
          <div className="grid grid-cols-2 gap-2 sm:flex">
            <Button href={compare} className="gap-2 px-3">
              <Scale className="h-4 w-4" aria-hidden /> Compare {saved.length > 1 ? Math.min(saved.length, 3) : ''}
            </Button>
            <WhatsAppLink className="px-3" text={`My university shortlist: ${saved.slice(0, 3).map((u) => shortName(u.name)).join(', ')}. What do you think?`} path={compare}>
              Ask a friend
            </WhatsAppLink>
          </div>
          <UncheckedNote />
          <div className="mx-auto grid max-w-xl gap-4 md:max-w-none md:grid-cols-2 lg:grid-cols-3">
            {saved.map((u) => <UniversityCard key={u.id} university={u} saved signedIn={signedIn} />)}
          </div>
        </>
      ) : (
        <div className="card space-y-4 p-6">
          <span className="grid h-14 w-14 place-items-center rounded-3xl bg-primary-soft text-primary"><Bookmark className="h-6 w-6" aria-hidden /></span>
          <h2 className="font-display text-xl font-extrabold">Start your shortlist</h2>
          <p className="text-sm text-text-muted">Tap the bookmark on any university and it shows up here, ready to compare.</p>
          <SearchBox action="/universities" label="Find a university" placeholder="Find a university" />
        </div>
      )}
    </div>
  );
}
