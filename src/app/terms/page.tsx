import Link from 'next/link';

export default function TermsPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <h1 className="text-4xl font-display font-bold mb-4">Terms of Service</h1>
      <p className="text-sm text-text-muted mb-8">Effective Date: November 2026</p>

      <div className="space-y-8 text-sm leading-relaxed text-text">
        <section className="space-y-3">
          <h2 className="text-xl font-display font-bold">1. Purpose and Acceptance</h2>
          <p>
            UniVox PK is an educational review and transparent fee ranking portal for Pakistan. By accessing or using UniVox PK, you agree to comply with and be bound by these Terms.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-display font-bold">2. Student Reviews & Authenticity</h2>
          <ul className="list-disc list-inside space-y-1.5 text-text-muted">
            <li>You may only submit reviews for universities, departments, and course offerings in which you are or were enrolled as a verified student.</li>
            <li>You agree to submit factual, honest, and firsthand experiences without defamation or personal attacks.</li>
            <li>University administration, faculty members, and marketing agencies are strictly prohibited from submitting synthetic, paid, or institutionally sponsored reviews.</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-display font-bold">3. Pseudonymity & Content Integrity</h2>
          <p>
            Reviews on UniVox PK are published under student pseudonyms to safeguard reviewers against academic retaliation. Each review revision is cryptographically timestamped and hashed using SHA-256 for auditability.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-display font-bold">4. Fee Data & Accuracy Disclaimer</h2>
          <p>
            Tuition fee schedules and scholarship coverage values are compiled from official university publications and verified crowd data. While we strive for absolute accuracy, applicants should confirm official admission schedules directly with institutional registrars.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-display font-bold">5. Takedown & Content Moderation</h2>
          <p>
            Content that violates our harassment, hate speech, or false identity policies is subject to moderation queue review and removal. Official institutions can submit formal dispute notifications via our{' '}
            <Link href="/takedown" className="text-primary hover:underline">
              Takedown Request form
            </Link>.
          </p>
        </section>
      </div>
    </div>
  );
}

