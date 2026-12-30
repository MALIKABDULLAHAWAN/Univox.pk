export default function PrivacyPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-display font-extrabold mb-4">Privacy Policy</h1>
      <p className="text-sm text-text-muted mb-8">Last Updated: December 2026</p>

      <div className="space-y-8 text-sm leading-relaxed text-text">
        <section className="space-y-3">
          <h2 className="text-xl font-display font-extrabold">1. How We Protect Student Identity</h2>
          <p>
            UniVox PK was built with a fundamental privacy principle: <strong>students should never face academic or administrative backlash for sharing honest educational feedback.</strong>
          </p>
          <p>
            When you verify your enrollment via @edu.pk email or student identification documents, your real identity is never shown with your public reviews. They are displayed under a pseudonym unless you choose to show your display name. We keep the link between your account and your reviews privately, to prevent abuse. We may have to share it if a court or other lawful authority requires it.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-display font-extrabold">2. Information We Collect</h2>
          <ul className="list-disc list-inside space-y-1.5 text-text-muted">
            <li><strong>Account data:</strong> Name, email address, and authentication provider identifiers.</li>
            <li><strong>Verification proof:</strong> A code sent to your university email, or temporary document uploads. Our database keeps only a scrambled (keyed hash) form of your university address, so one address can verify only one account. The code is sent through our email provider, Brevo, which handles the address to deliver it and can keep a record of the message. The same provider delivers the link if you ask to reset your password. Verification documents are inspected privately by the UniVox PK admin and deleted following verification approval.</li>
            <li><strong>Saved universities:</strong> Kept in your account when you are signed in. Without an account, the list stays in a cookie on your own device.</li>
            <li><strong>Department, courses and notes:</strong> The department you choose, what you add to it and how you vote. Your name is not shown beside them; a reason you give for disagreeing is shown without it. What went live stays if you delete your account.</li>
            <li><strong>Review contributions:</strong> Star ratings, criteria scores, program names, and written comments.</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-display font-extrabold">3. Evidence & Media Stripping</h2>
          <p>
            Optional photos or document evidence attached to reviews (e.g. syllabus or fee receipt) have all EXIF metadata (including location, device serials, and timestamps) stripped prior to storage.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-display font-extrabold">4. Zero Data Selling</h2>
          <p>
            UniVox PK does not sell student data, personal information, or browsing activity to commercial advertisers, student recruiters, or third-party data brokers.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-display font-extrabold">5. Account & Data Deletion</h2>
          <p>
            You can delete your account at any time through your dashboard profile settings. Upon deletion, your personal details are expunged from our database records. The scrambled form of a university address you verified is kept, no longer linked to your account, so it cannot be used to verify a new one.
          </p>
        </section>
      </div>
    </div>
  );
}

