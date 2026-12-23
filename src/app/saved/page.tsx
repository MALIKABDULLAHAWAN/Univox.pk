import Link from 'next/link';
import UniversityCard from '@/components/UniversityCard';
import SaveButton from '@/components/SaveButton';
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
    <div className="max-w-[1280px] mx-auto px-4 lg:px-8 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <h1 className="text-3xl font-serif font-bold">Saved Universities</h1>
        {saved.length > 1 && (
          <Link className="text-primary font-medium" href={`/compare?${saved.slice(0, 3).map((u) => `u=${u.slug}`).join('&')}`}>
            Compare {Math.min(saved.length, 3)}
          </Link>
        )}
      </div>
      {saved.length ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {saved.map((u) => (
            <div key={u.id} className="space-y-2">
              <UniversityCard university={u} />
              <SaveButton universityId={u.id} initialSaved signedIn />
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 space-y-4">
          <p className="text-text-muted">You have not saved any universities yet.</p>
          <Button href="/universities">Browse Universities</Button>
        </div>
      )}
    </div>
  );
}
