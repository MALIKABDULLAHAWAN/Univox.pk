import Link from 'next/link';
import UniversityCard from '@/components/UniversityCard';
import UncheckedNote from '@/components/UncheckedNote';
import Button from '@/components/ui/Button';
import { getUniversitySummaries } from '@/lib/data';
import { prisma } from '@/lib/prisma';
import { requirePageUser } from '@/lib/session';

export const dynamic = 'force-dynamic';

export default async function SavedPage() {
  const user = await requirePageUser('/saved');
  const ids = new Set(
    (await prisma.savedUniversity.findMany({ where: { userId: user.id } })).map((s) => s.universityId)
  );
  const saved = (await getUniversitySummaries()).filter((u) => ids.has(u.id));

  return (
    <div className="max-w-[1080px] mx-auto px-4 py-5">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <h1 className="text-3xl font-display font-bold">Saved Universities</h1>
        {saved.length > 1 && (
          <Link className="text-primary font-medium" href={`/compare?${saved.slice(0, 3).map((u) => `u=${u.slug}`).join('&')}`}>
            Compare {Math.min(saved.length, 3)}
          </Link>
        )}
      </div>
      {saved.length ? (
        <div className="space-y-4">
          <UncheckedNote />
          <div className="mx-auto grid max-w-xl gap-4 md:max-w-none md:grid-cols-2 lg:grid-cols-3">
            {saved.map((u) => <UniversityCard key={u.id} university={u} saved signedIn />)}
          </div>
        </div>
      ) : (
        <div className="text-center py-16 space-y-4">
          <p className="text-text-muted">Nothing saved yet. Tap the bookmark on a university to keep it here.</p>
          <Button href="/universities">Browse Universities</Button>
        </div>
      )}
    </div>
  );
}
