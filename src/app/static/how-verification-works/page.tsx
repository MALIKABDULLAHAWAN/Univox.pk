export default function HowVerificationWorks() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <h1 className="text-4xl font-display font-bold mb-8">How Verification Works</h1>
      
      <div className="space-y-10">
        <div className="space-y-4">
          <h2 className="text-2xl font-display font-bold mb-4">Four Layers of Trust</h2>
          <ol className="list-decimal list-inside space-y-6 text-text leading-relaxed">
            <li>
              <strong>Verified Affiliation</strong>
              <p className="text-sm text-text-muted mt-1">
                Students prove enrollment with a code sent to their university email. Where a code cannot be sent, moderators check a student card or fee voucher instead. Reviews show a "Verified student" badge and a pseudonym; the real identity stays private.
              </p>
            </li>
            <li>
              <strong>Evidence</strong>
              <p className="text-sm text-text-muted mt-1">
                Photos (JPEG or PNG) are optional and earn an "Evidence attached" badge. Uploads are stored privately and stripped of metadata.
              </p>
            </li>
            <li>
              <strong>Peer Confirmation and Flags</strong>
              <p className="text-sm text-text-muted mt-1">
                Verified students of the same university can confirm or flag a review. Three confirmations mark it "Community confirmed"; flags go to the moderator queue.
              </p>
            </li>
            <li>
              <strong>Credibility Score</strong>
              <p className="text-sm text-text-muted mt-1">
                A simple, visible tier based on confirmed reviews and upheld flags. It is a badge first and does not weight ratings until there is enough data to justify it.
              </p>
            </li>
          </ol>
        </div>

        <div className="space-y-4">
          <h2 className="text-2xl font-display font-bold mb-4">Tamper Evidence, Not Blockchain</h2>
          <p className="text-text leading-relaxed">
            Each review revision stores a SHA-256 hash of its content and a timestamp. Edits create a new revision rather than overwriting the old one. This gives an auditable history at no extra cost, and the site describes it that way.
          </p>
        </div>

        <div className="space-y-4">
          <h2 className="text-2xl font-display font-bold mb-4">Rules That Limit Abuse</h2>
          <ul className="list-disc list-inside text-sm text-text-muted space-y-2">
            <li>One review per student per university per academic year</li>
            <li>No average score is shown until a university has at least 5 verified reviews</li>
            <li>Staff may not review their own institution; moderators remove such reviews</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
