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

      <h1 className="text-3xl font-display font-extrabold mb-4">How UniVox PK Calculates Scores</h1>
      <p className="text-lg text-text-muted mb-8 leading-relaxed">
        Most university rankings look only at research citations or elite reputation. UniVox PK uses a transparent, mathematical formula combining what university really costs with verified feedback from current students.
      </p>

      <div className="space-y-10">
        {/* The Formula Card */}
        <section className="card p-6 lg:p-8 shadow-sm space-y-4">
          <div className="flex items-center gap-3 text-primary">
            <Calculator className="w-6 h-6" />
            <h2 className="text-xl font-display font-extrabold">The Composite Score Formula</h2>
          </div>
          
          <div className="p-4 bg-surface-muted rounded-2xl text-center font-mono text-lg sm:text-xl font-bold text-primary">
            S = 0.30 C + 0.35 R + 0.15 H + 0.20 I
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="p-4 rounded-xl bg-background border border-border">
              <span className="font-bold text-primary">30% — Cost Score (C)</span>
              <p className="text-xs text-text-muted mt-1">
                Normalized 0–100 scale where lower tuition fees relative to degree type earn a higher score.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-background border border-border">
              <span className="font-bold text-star">35% — Bayesian Review Score (R)</span>
              <p className="text-xs text-text-muted mt-1">
                Weighted average of verified student reviews, dampening outliers until a threshold of reviews is reached.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-background border border-border">
              <span className="font-bold text-primary">15% — Scholarship Availability (H)</span>
              <p className="text-xs text-text-muted mt-1">
                Counts the scholarships listed for the university: 34 points each, up to 100. A starting assumption.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-background border border-border">
              <span className="font-bold text-primary">20% — Infrastructure & Facilities (I)</span>
              <p className="text-xs text-text-muted mt-1">
                The average labs and facilities rating from verified reviews, dampened the same way as R.
              </p>
            </div>
          </div>
        </section>

        {/* Bayesian Formula */}
        <section className="space-y-4">
          <h2 className="text-xl font-display font-extrabold flex items-center gap-2">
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

        {/* Price bands */}
        <section className="space-y-4">
          <h2 className="text-xl font-display font-extrabold">Price labels</h2>
          <p className="text-sm text-text leading-relaxed">
            The label on a university goes by the average of its listed yearly fees. The score above compares fees program by program; the label does not.
          </p>
          <ul className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
            <li className="card p-4"><strong className="block">Under PKR 250k</strong>a year</li>
            <li className="card p-4"><strong className="block">PKR 250k–600k</strong>a year</li>
            <li className="card p-4"><strong className="block">PKR 600k+</strong>a year</li>
          </ul>
        </section>

        {/* Verification Guarantee */}
        <section className="p-6 bg-primary-soft text-primary rounded-[24px] flex items-start gap-4">
          <ShieldCheck className="w-6 h-6 shrink-0 mt-1" />
          <div className="space-y-1">
            <div className="font-bold text-sm">Transparency Guarantee</div>
            <p className="text-xs leading-relaxed opacity-90">
              Each fee links to its source where one is known, and says whether it has been checked. All weights are starting assumptions to be tuned. No institution can pay to alter its score or remove verified reviews.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}

