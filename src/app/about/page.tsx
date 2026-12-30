export default function AboutPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-6 px-4 py-8 leading-relaxed">
      <h1 className="text-2xl font-semibold">About UniVox PK</h1>
      <p>UniVox PK shows what a university costs next to what its current students say, to help Pakistani applicants choose.</p>
      <section className="space-y-2">
        <h2 className="text-lg font-semibold">Why it exists</h2>
        <p>Most rankings leave out cost, university websites are marketing, and advice in social media groups is scattered. Fees, scholarships and recent student experience are rarely in one place.</p>
      </section>
      <section className="space-y-2">
        <h2 className="text-lg font-semibold">What you can rely on</h2>
        <p>A review counts only if its author is a verified student of that university. The score takes cost into account, not just reputation.</p>
      </section>
      <section className="space-y-2">
        <h2 className="text-lg font-semibold">Writing a review</h2>
        <ol className="list-decimal space-y-1 pl-5">
          <li>Choose your university and program.</li>
          <li>Show that you study there, with a university email or a document.</li>
          <li>Give up to five star ratings and write your review.</li>
          <li>It appears at once if you are verified and it passes the filter. Other verified students can confirm or report it.</li>
        </ol>
      </section>
      <section className="space-y-2">
        <h2 className="text-lg font-semibold">Edit history</h2>
        <p>Each version of a review is stored with a SHA-256 fingerprint of its text and time. An edit adds a new version and keeps the old one.</p>
      </section>
    </div>
  );
}
