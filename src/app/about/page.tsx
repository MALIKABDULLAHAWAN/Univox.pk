export default function AboutPage() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-display font-extrabold mb-8">About UniVox PK</h1>
      <p className="text-lg text-text mb-8 leading-relaxed">
        UniVox PK helps Pakistani applicants choose a university by combining what it really costs with what current students say.
      </p>
      <div className="space-y-8">
        <div className="space-y-4">
          <h2 className="text-xl font-display font-extrabold mb-4">The Problem</h2>
          <p className="text-text leading-relaxed">
            Applicants today choose from rankings that ignore cost, polished marketing pages, and advice in social media groups.
            No single place combines fees, scholarships, and recent student experience.
          </p>
        </div>
        <div className="space-y-4">
          <h2 className="text-xl font-display font-extrabold mb-4">Our Solution</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="card p-6 shadow-sm">
              <h3 className="font-display text-xl font-medium mb-4">Verified Student Reviews</h3>
              <p className="text-text leading-relaxed">
                Every review counts only if its author is a verified student of that university.
              </p>
            </div>
            <div className="card p-6 shadow-sm">
              <h3 className="font-display text-xl font-medium mb-4">Budget-Adjusted Ranking</h3>
              <p className="text-text leading-relaxed">
                A transparent score that accounts for real affordability, not just reputation.
              </p>
            </div>
          </div>
        </div>
        <div className="space-y-4">
          <h2 className="text-xl font-display font-extrabold mb-4">How It Works</h2>
          <ol className="list-decimal list-inside space-y-2 text-text leading-relaxed">
            <li>Enter a university and program</li>
            <li>Verify enrollment via email or document</li>
            <li>Rate on 5 criteria with stars</li>
            <li>Write an honest review</li>
            <li>It shows at once if you are verified and it passes our filter. Verified students can then confirm or report it</li>
          </ol>
        </div>
        <div className="space-y-4">
          <h2 className="text-xl font-display font-extrabold mb-4">Transparency</h2>
          <p className="text-text leading-relaxed">
            Each review revision stores a SHA-256 hash of its content and timestamp. Edits create new revisions rather than overwriting the old one.
          </p>
        </div>
      </div>
    </div>
  );
}
