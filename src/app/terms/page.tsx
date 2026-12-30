import Link from 'next/link';

export default function TermsPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-display font-extrabold mb-4">Terms of Service</h1>
      <p className="text-sm text-text-muted mb-8">Effective Date: December 2026</p>

      <div className="space-y-8 text-sm leading-relaxed text-text">
        <section className="space-y-3">
          <h2 className="text-xl font-display font-extrabold">1. Purpose and Acceptance</h2>
          <p>
            UniVox PK is an educational review and transparent fee ranking portal for Pakistan. By accessing or using UniVox PK, you agree to comply with and be bound by these Terms.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-display font-extrabold">2. Student Reviews & Authenticity</h2>
          <ul className="list-disc list-inside space-y-1.5 text-text-muted">
            <li>You may only submit reviews for universities, departments, and course offerings in which you are or were enrolled as a verified student.</li>
            <li>You agree to submit factual, honest, and firsthand experiences without defamation or personal attacks.</li>
            <li>Do not name individuals, share anyone&apos;s private details, accuse anyone of a crime you cannot show, or write about religion, sect or anyone&apos;s family.</li>
            <li>You are responsible for what you write. A false statement that harms someone&apos;s reputation can be an offence under Pakistani law, including the Prevention of Electronic Crimes Act 2016.</li>
            <li>University administration, faculty members, and marketing agencies are strictly prohibited from submitting synthetic, paid, or institutionally sponsored reviews.</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-display font-extrabold">3. Pseudonymity & Content Integrity</h2>
          <p>
            Reviews on UniVox PK are published under student pseudonyms to safeguard reviewers against academic retaliation. Each review revision is cryptographically timestamped and hashed using SHA-256 for auditability.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-display font-extrabold">4. Fee Data & Accuracy Disclaimer</h2>
          <p>
            Tuition fee schedules and scholarship coverage values are compiled from official university publications and verified crowd data. While we strive for absolute accuracy, applicants should confirm official admission schedules directly with institutional registrars.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-display font-extrabold">5. Takedown & Content Moderation</h2>
          <p>
            Reviews from verified students are published automatically after a filter check. They are not read by a person first, and they are the views of the students who wrote them, not of UniVox PK. Verified students can report a review, and three reports hide it until it has been looked at. We do not rewrite reviews, but we can hide or remove any of them. Anyone named or affected, including institutions, can ask for removal through our{' '}
            <Link href="/takedown" className="text-primary hover:underline">
              removal request form
            </Link>.
          </p>
        </section>
      </div>
    </div>
  );
}

