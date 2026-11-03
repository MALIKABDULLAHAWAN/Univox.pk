import Link from 'next/link';
import { ArrowLeft, Calculator, ShieldCheck, Scale, Award } from 'lucide-react';

export default function RankingMethodologyPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <Link
        href="/rankings"
        className="inline-flex items-center gap-2 text-sm text-text-muted hover:text-text mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Rankings
      </Link>

      <h1 className="text-4xl font-serif font-bold mb-4">How UniVox PK Calculates Scores</h1>
      <p className="text-lg text-text-muted mb-8 leading-relaxed">
        Most university rankings look only at research citations or elite reputation. UniVox PK uses a transparent, mathematical formula combining what university really costs with verified feedback from current students.
      </p>

      <div className="space-y-10">
        {/* The Formula Card */}
        <section className="bg-surface border border-border rounded-[28px] p-6 lg:p-8 shadow-sm space-y-4">
          <div className="flex items-center gap-3 text-primary">
            <Calculator className="w-6 h-6" />
            <h2 className="text-2xl font-serif font-bold">The Composite Score Formula</h2>
          </div>
          
          <div className="p-4 bg-surface-muted rounded-2xl text-center font-mono text-lg sm:text-xl font-bold text-primary">
            S = 0.30 C + 0.35 R + 0.15 H + 0.20 I
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="p-4 rounded-xl bg-background border border-border">
              <span className="font-bold text-emerald-700 dark:text-emerald-400">30% — Cost Score (C)</span>
              <p className="text-xs text-text-muted mt-1">
                Normalized 0–100 scale where lower tuition fees relative to degree type earn a higher score.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-background border border-border">
              <span className="font-bold text-amber-700 dark:text-amber-400">35% — Bayesian Review Score (R)</span>
              <p className="text-xs text-text-muted mt-1">
                Weighted average of verified student reviews, dampening outliers until a threshold of reviews is reached.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-background border border-border">
              <span className="font-bold text-violet-700 dark:text-violet-400">15% — Scholarship Availability (H)</span>
              <p className="text-xs text-text-muted mt-1">
                Evaluates the percentage of students receiving need-based and merit aid (e.g. LUMS NOP, HEC Ehsaas, Ihsan Trust).
              </p>
            </div>
            <div className="p-4 rounded-xl bg-background border border-border">
              <span className="font-bold text-blue-700 dark:text-blue-400">20% — Infrastructure & Facilities (I)</span>
              <p className="text-xs text-text-muted mt-1">
                Verified ratings covering academic labs, computing resources, libraries, hostels, and campus reliability.
              </p>
            </div>
          </div>
        </section>

        {/* Bayesian Formula */}
        <section className="space-y-4">
          <h2 className="text-2xl font-serif font-bold flex items-center gap-2">
            <Scale className="w-6 h-6 text-primary" />
            Bayesian Review Averaging
          </h2>
          <p className="text-sm text-text leading-relaxed">
            A small college with one 5-star review shouldn't rank above a university with hundreds of 4.6-star reviews. To prevent sample size distortion, we calculate the Bayesian mean:
          </p>
          <div className="p-4 bg-surface border border-border rounded-2xl font-mono text-sm text-text">
            S = ((v × r) + (m × C)) / (v + m)
          </div>
          <ul className="list-disc list-inside text-xs text-text-muted space-y-1">
            <li><strong>v</strong> = Number of verified reviews for the institution</li>
            <li><strong>r</strong> = Arithmetic average rating of the institution</li>
            <li><strong>m</strong> = Minimum review threshold (5 verified reviews required)</li>
            <li><strong>C</strong> = Global mean rating across all universities on UniVox PK</li>
          </ul>
        </section>

        {/* Budget Tiers */}
        <section className="space-y-4">
          <h2 className="text-2xl font-serif font-bold">Budget Tier Thresholds</h2>
          <p className="text-sm text-text leading-relaxed">
            Tuition tiers in Pakistan are categorized into three percentile bands updated each academic year:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800">
              <div className="font-bold text-sm text-emerald-800 dark:text-emerald-300">Budget-friendly</div>
              <p className="text-xs text-text-muted mt-1">Below PKR 250,000 / year (primarily public sector universities).</p>
            </div>
            <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800">
              <div className="font-bold text-sm text-amber-800 dark:text-amber-300">Mid-range</div>
              <p className="text-xs text-text-muted mt-1">PKR 250,000 – 600,000 / year (semi-government and mid-tier private).</p>
            </div>
            <div className="p-4 rounded-2xl bg-violet-50 dark:bg-violet-950/40 border border-violet-200 dark:border-violet-800">
              <div className="font-bold text-sm text-violet-800 dark:text-violet-300">Premium</div>
              <p className="text-xs text-text-muted mt-1">Above PKR 600,000 / year (private institutions with substantial endowments).</p>
            </div>
          </div>
        </section>

        {/* Verification Guarantee */}
        <section className="p-6 bg-primary-soft text-primary rounded-[24px] flex items-start gap-4">
          <ShieldCheck className="w-6 h-6 shrink-0 mt-1" />
          <div className="space-y-1">
            <div className="font-bold text-sm">Transparency Guarantee</div>
            <p className="text-xs leading-relaxed opacity-90">
              Fee schedules on UniVox PK are backed by direct links to public university admission portals and timestamped verification records. No institution can pay to alter its score or remove verified reviews.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}

