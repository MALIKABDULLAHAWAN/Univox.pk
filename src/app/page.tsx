import Search from '@/components/Search';
import UniversityCard from '@/components/UniversityCard';
import ReviewList from '@/components/ReviewList';
import Button from '@/components/ui/Button';
import Link from 'next/link';
import { Sparkles, ArrowRight, TrendingUp } from 'lucide-react';
import { getPublishedReviews, getUniversitySummaries } from '@/lib/data';
import { filterUniversities, parseFilters } from '@/lib/filters';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const all = await getUniversitySummaries();
  const featuredUniversities = filterUniversities(all, parseFilters({})).slice(0, 6);
  const recentReviews = await getPublishedReviews({}, { take: 3 });

  const programCounts = new Map<string, number>();
  for (const u of all) for (const p of u.programs) programCounts.set(p, (programCounts.get(p) ?? 0) + 1);
  const programs = [...programCounts].sort((a, b) => b[1] - a[1]).slice(0, 6);

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden py-16 md:py-24 px-4 lg:px-8 border-b border-border bg-gradient-to-b from-surface-muted/50 to-background">
        <div className="max-w-[1280px] mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary-soft text-primary text-xs font-semibold tracking-wide border border-primary/20">
            <Sparkles className="w-3.5 h-3.5 text-accent" />
            Pakistan's First Budget-Adjusted University Guide
          </div>

          <h1 className="font-serif text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-text max-w-4xl mx-auto leading-[1.1]">
            Real Costs. Real Experience. <span className="text-primary italic">Verified Truth.</span>
          </h1>

          <p className="text-text-muted text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
            Helping Pakistani applicants choose a university by combining verified fee schedules and transparent scholarships with authentic feedback from enrolled students.
          </p>

          {/* Search Box */}
          <div className="max-w-2xl mx-auto pt-4">
            <Search />
          </div>

          {/* Budget Tier Quick Shortcuts */}
          <div className="pt-6">
            <div className="text-xs font-medium text-text-muted mb-3 uppercase tracking-wider">
              Explore by budget tier
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/universities?tier=Budget-friendly"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 transition-colors text-sm font-medium dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-800"
              >
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                Budget-friendly
              </Link>
              <Link
                href="/universities?tier=Mid-range"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100 transition-colors text-sm font-medium dark:bg-amber-950 dark:text-amber-300 dark:border-amber-800"
              >
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                Mid-range
              </Link>
              <Link
                href="/universities?tier=Premium"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-violet-50 text-violet-800 border border-violet-200 hover:bg-violet-100 transition-colors text-sm font-medium dark:bg-violet-950 dark:text-violet-300 dark:border-violet-800"
              >
                <span className="w-2 h-2 rounded-full bg-violet-500" />
                Premium
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Programs */}
      <section className="py-12 px-4 lg:px-8 border-b border-border bg-surface">
        <div className="max-w-[1280px] mx-auto">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" />
              <h2 className="font-serif text-2xl font-bold">Popular programs</h2>
            </div>
            <Link href="/rankings" className="text-sm font-medium text-primary hover:underline flex items-center gap-1">
              View all rankings <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {programs.map(([name, count]) => (
              <Link
                key={name}
                href={`/universities?program=${encodeURIComponent(name)}`}
                className="p-4 rounded-2xl bg-surface-muted border border-border hover:border-primary/30"
              >
                <span className="text-sm font-medium text-text line-clamp-2">{name}</span>
                <span className="text-xs text-text-muted mt-2 block">
                  {count} {count === 1 ? 'university' : 'universities'}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Universities */}
      <section className="py-16 px-4 lg:px-8 border-b border-border">
        <div className="max-w-[1280px] mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
            <div>
              <h2 className="font-serif text-3xl font-bold">Featured Universities</h2>
              <p className="text-text-muted text-sm mt-1">
                Scores appear once a university has enough verified reviews.
              </p>
            </div>
            <Button variant="secondary" href="/universities">
              Browse All Universities
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredUniversities.map((uni) => (
              <UniversityCard key={uni.id} university={uni} />
            ))}
          </div>
        </div>
      </section>

      {/* How Verification Works — 3 Steps */}
      <section className="py-16 px-4 lg:px-8 bg-surface border-b border-border">
        <div className="max-w-[1280px] mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
            <h2 className="font-serif text-3xl font-bold">Why UniVox Reviews Are Trusted</h2>
            <p className="text-text-muted text-sm leading-relaxed">
              Reviewers must be verified, moderators read every review before it appears, and each revision is hashed.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-8 rounded-[28px] bg-background border border-border space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-primary-soft text-primary flex items-center justify-center font-bold">
                1
              </div>
              <h3 className="font-serif text-xl font-bold">Verified Student Affiliation</h3>
              <p className="text-sm text-text-muted leading-relaxed">
                Every review requires enrollment proof: a university email address, or a student card or fee voucher checked by a moderator. Reviewers write under pseudonyms to protect privacy while ensuring legitimacy.
              </p>
            </div>

            <div className="p-8 rounded-[28px] bg-background border border-border space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 flex items-center justify-center font-bold">
                2
              </div>
              <h3 className="font-serif text-xl font-bold">Peer Confirmation</h3>
              <p className="text-sm text-text-muted leading-relaxed">
                Reviews are confirmed or flagged by verified peers from the same university. Three peer confirmations award a "Community confirmed" trust badge.
              </p>
            </div>

            <div className="p-8 rounded-[28px] bg-background border border-border space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-300 flex items-center justify-center font-bold">
                3
              </div>
              <h3 className="font-serif text-xl font-bold">Cryptographic Tamper-Evidence</h3>
              <p className="text-sm text-text-muted leading-relaxed">
                Every review revision is permanently hashed with SHA-256. Edits produce an auditable history rather than silent overwrites, ensuring transparency.
              </p>
            </div>
          </div>

          <div className="mt-10 text-center">
            <Button variant="secondary" href="/static/how-verification-works">
              Read How Verification Works in Detail
            </Button>
          </div>
        </div>
      </section>

      {/* Recent Verified Reviews */}
      <section className="py-16 px-4 lg:px-8 border-b border-border">
        <div className="max-w-[1280px] mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
            <div>
              <h2 className="font-serif text-3xl font-bold">Recent Student Reviews</h2>
              <p className="text-text-muted text-sm mt-1">
                Fresh, honest experiences shared by current undergraduate and graduate students.
              </p>
            </div>
            <Button variant="primary" href="/review/new">
              Write a Review
            </Button>
          </div>

          <ReviewList reviews={recentReviews} showUniversity />
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-surface border-t border-border py-12 px-4 lg:px-8 text-sm">
        <div className="max-w-[1280px] mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
          <div className="col-span-2 md:col-span-1 space-y-3">
            <span className="font-serif text-2xl font-bold tracking-tight">
              UniVox<span className="text-primary">.pk</span>
            </span>
            <p className="text-text-muted text-xs leading-relaxed">
              Transparent, budget-adjusted university rankings and verified student reviews for Pakistani applicants.
            </p>
          </div>

          <div className="space-y-2">
            <h4 className="font-semibold text-xs uppercase tracking-wider text-text">Explore</h4>
            <ul className="space-y-1.5 text-text-muted text-xs">
              <li><Link href="/universities" className="hover:text-primary">All Universities</Link></li>
              <li><Link href="/rankings" className="hover:text-primary">Rankings & Scores</Link></li>
              <li><Link href="/compare" className="hover:text-primary">Side-by-Side Compare</Link></li>
              <li><Link href="/rankings/method" className="hover:text-primary">Score Methodology</Link></li>
            </ul>
          </div>

          <div className="space-y-2">
            <h4 className="font-semibold text-xs uppercase tracking-wider text-text">Trust & Safety</h4>
            <ul className="space-y-1.5 text-text-muted text-xs">
              <li><Link href="/static/how-verification-works" className="hover:text-primary">How Verification Works</Link></li>
              <li><Link href="/about" className="hover:text-primary">About UniVox PK</Link></li>
              <li><Link href="/moderation" className="hover:text-primary">Moderator Guidelines</Link></li>
              <li><Link href="/takedown" className="hover:text-primary">Takedown Request</Link></li>
            </ul>
          </div>

          <div className="space-y-2">
            <h4 className="font-semibold text-xs uppercase tracking-wider text-text">Legal</h4>
            <ul className="space-y-1.5 text-text-muted text-xs">
              <li><Link href="/terms" className="hover:text-primary">Terms of Service</Link></li>
              <li><Link href="/privacy" className="hover:text-primary">Privacy Policy</Link></li>
            </ul>
          </div>
        </div>

        <div className="max-w-[1280px] mx-auto pt-8 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-text-muted">
          <p>© 2026 UniVox PK. Built for Pakistani students.</p>
          <div className="flex items-center gap-4">
            <span>English</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
