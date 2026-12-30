import { ChevronDown } from 'lucide-react';

/** A title to scan, with the full wording behind a tap. */
function Row({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <details className="group">
      <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 px-4 font-bold [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown className="ml-auto h-4 w-4 shrink-0 text-text-muted group-open:rotate-180" aria-hidden />
      </summary>
      <div className="px-4 pb-4 text-sm leading-relaxed text-text-muted">{children}</div>
    </details>
  );
}

export default function HowVerificationWorks() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">
      <h1 className="text-3xl font-display font-extrabold">How verification works</h1>

      <div className="space-y-3">
          <h2 className="text-xl font-display font-extrabold">Five layers of trust</h2>
          <div className="card divide-y divide-border">
            <Row title="Verified Affiliation">
              Students prove enrollment with a code sent to their university email. If you have no university email or a code cannot be sent, we check a student card or fee voucher instead. Reviews show a "Verified student" badge and a pseudonym; the real identity stays private.
            </Row>
            <Row title="Automatic Filter">
              A verified student's review shows straight away, without a person reading it first. Insults and named people are turned back to be rewritten. Phone numbers, links, ID numbers, accusations such as bribery or harassment, and mentions of religion or family are held for a check. A filter cannot tell whether a claim is true, and it can miss things.
            </Row>
            <Row title="Evidence">
              Photos (JPEG or PNG) are optional and earn an "Evidence attached" badge. Uploads are stored privately and stripped of metadata.
            </Row>
            <Row title="Peer Confirmation and Flags">
              Verified students of the same university can confirm or flag a review. Three confirmations mark it "Community confirmed"; three reports hide a review until it has been looked at.
            </Row>
            <Row title="Credibility Score">
              A simple, visible tier based on confirmed reviews and upheld reports. It is a badge first and does not weight ratings until there is enough data to justify it.
            </Row>
          </div>
        </div>

      <div className="space-y-3">
          <h2 className="text-xl font-display font-extrabold">Also</h2>
          <div className="card divide-y divide-border">
            <Row title="Tamper evidence, not blockchain">
              Each review revision stores a SHA-256 hash of its content and a timestamp. Edits create a new revision rather than overwriting the old one. This gives an auditable history at no extra cost, and the site describes it that way.
            </Row>
            <Row title="Rules that limit abuse">
              <ul className="list-disc list-inside space-y-2">
                <li>One review per student per university per academic year</li>
                <li>No average score is shown until a university has at least 5 verified reviews</li>
                <li>Staff may not review their own institution; we remove such reviews when we learn of them</li>
              </ul>
            </Row>
          </div>
        </div>
    </div>
  );
}
