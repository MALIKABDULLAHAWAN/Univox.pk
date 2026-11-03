import Search from '@/components/Search';
import UniversityCard from '@/components/UniversityCard';
import ReviewCard from '@/components/ReviewCard';
import BudgetSlider from '@/components/ui/BudgetSlider';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Link from 'next/link';
import {
  ShieldCheck,
  Award,
  Sparkles,
  ArrowRight,
  TrendingUp,
  DollarSign,
  GraduationCap,
  Users,
  CheckCircle2,
  Lock,
} from 'lucide-react';

export default function Home() {
  const featuredUniversities = [
    {
      name: 'NUST - National University of Sciences & Technology',
      city: 'Islamabad',
      tier: 'Mid-range' as const,
      score: 92,
      feeRange: 'PKR 420,000 / year',
      reviewCount: 128,
      scholarshipTag: 'HEC & Merit scholarships',
    },
    {
      name: 'LUMS - Lahore University of Management Sciences',
      city: 'Lahore',
      tier: 'Premium' as const,
      score: 94,
      feeRange: 'PKR 1,200,000 / year',
      reviewCount: 150,
      scholarshipTag: 'NOP 100% Scholarship',
    },
    {
      name: 'FAST-NUCES',
      city: 'Lahore / Islamabad',
      tier: 'Mid-range' as const,
      score: 85,
      feeRange: 'PKR 380,000 / year',
      reviewCount: 95,
      scholarshipTag: 'Merit-based scholarships',
    },
    {
      name: 'COMSATS University',
      city: 'Islamabad',
      tier: 'Budget-friendly' as const,
      score: 79,
      feeRange: 'PKR 180,000 / year',
      reviewCount: 67,
      scholarshipTag: 'Work-study available',
    },
    {
      name: 'GIKI - Ghulam Ishaq Khan Institute',
      city: 'Topi, Swabi',
      tier: 'Premium' as const,
      score: 88,
      feeRange: 'PKR 850,000 / year',
      reviewCount: 42,
      scholarshipTag: 'Need-based available',
    },
    {
      name: 'UET Lahore',
      city: 'Lahore',
      tier: 'Budget-friendly' as const,
      score: 76,
      feeRange: 'PKR 95,000 / year',
      reviewCount: 54,
    },
  ];

  const recentReviews = [
    {
      id: '1',
      pseudonym: 'CyberKnight',
      initials: 'CK',
      isVerified: true,
      hasEvidence: true,
      isConfirmed: true,
      rating: 4.8,
      text: 'SEECS labs at NUST are world-class. The high-performance compute cluster helped tremendously during my final year deep learning thesis. Career office support is genuinely proactive.',
      upvotes: 34,
      downvotes: 1,
    },
    {
      id: '2',
      pseudonym: 'LahoreScholar',
      initials: 'LS',
      isVerified: true,
      hasEvidence: true,
      isConfirmed: true,
      rating: 4.7,
      text: 'LUMS SDSB faculty have genuine industry backgrounds. The case-study methodology is intense and prepares you well, but be prepared for continuous 60-hour study weeks.',
      upvotes: 28,
      downvotes: 2,
    },
    {
      id: '3',
      pseudonym: 'KernelCoder',
      initials: 'KC',
      isVerified: true,
      hasEvidence: false,
      isConfirmed: true,
      rating: 4.5,
      text: 'FAST CS programming assignments will test your limits. The strict deadline culture forces real discipline. Top tech employers in Pakistan hire heavily from our batch.',
      upvotes: 41,
      downvotes: 3,
    },
  ];

  const trendingDepartments = [
    { name: 'Computer Science', count: '450+ reviews', href: '/rankings' },
    { name: 'Software Engineering', count: '320+ reviews', href: '/rankings' },
    { name: 'Business Administration (BBA)', count: '290+ reviews', href: '/rankings' },
    { name: 'Electrical Engineering', count: '210+ reviews', href: '/rankings' },
    { name: 'Data Science & AI', count: '180+ reviews', href: '/rankings' },
    { name: 'Mechanical Engineering', count: '140+ reviews', href: '/rankings' },
  ];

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
              Explore by Yearly Budget Tier
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/universities"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 transition-colors text-sm font-medium dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-800"
              >
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                Budget-friendly (Under PKR 250k)
              </Link>
              <Link
                href="/universities"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100 transition-colors text-sm font-medium dark:bg-amber-950 dark:text-amber-300 dark:border-amber-800"
              >
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                Mid-range (PKR 250k – 600k)
              </Link>
              <Link
                href="/universities"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-violet-50 text-violet-800 border border-violet-200 hover:bg-violet-100 transition-colors text-sm font-medium dark:bg-violet-950 dark:text-violet-300 dark:border-violet-800"
              >
                <span className="w-2 h-2 rounded-full bg-violet-500" />
                Premium (PKR 600k+)
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Trending Departments */}
      <section className="py-12 px-4 lg:px-8 border-b border-border bg-surface">
        <div className="max-w-[1280px] mx-auto">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" />
              <h2 className="font-serif text-2xl font-bold">Trending Departments</h2>
            </div>
            <Link href="/rankings" className="text-sm font-medium text-primary hover:underline flex items-center gap-1">
              View all rankings <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {trendingDepartments.map((dept) => (
              <Link
                key={dept.name}
                href={dept.href}
                className="p-4 rounded-2xl bg-surface-muted hover:bg-primary-soft/50 border border-border hover:border-primary/30 transition-all text-left flex flex-col justify-between group"
              >
                <span className="text-sm font-medium text-text group-hover:text-primary transition-colors line-clamp-2">
                  {dept.name}
                </span>
                <span className="text-xs text-text-muted mt-2 block">{dept.count}</span>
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
                Top rated institutions with verified student consensus and verified tuition fee schedules.
              </p>
            </div>
            <Button variant="secondary" href="/universities">
              Browse All Universities
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredUniversities.map((uni, idx) => (
              <Link key={idx} href={`/universities/${idx + 1}`} className="block group">
                <UniversityCard {...uni} className="group-hover:border-primary/40 transition-all h-full" />
              </Link>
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
              We eliminate paid marketing and fake reviews with a cryptographic 4-layer verification system designed specifically for Pakistan.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-8 rounded-[28px] bg-background border border-border space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-primary-soft text-primary flex items-center justify-center font-bold">
                1
              </div>
              <h3 className="font-serif text-xl font-bold">Verified Student Affiliation</h3>
              <p className="text-sm text-text-muted leading-relaxed">
                Every review requires enrollment proof via university @edu.pk email or verified fee voucher. Reviewers write under pseudonyms to protect privacy while ensuring legitimacy.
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

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {recentReviews.map((rev) => (
              <ReviewCard key={rev.id} {...rev} />
            ))}
          </div>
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
            <span>•</span>
            <span>اردو (Urdu)</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
