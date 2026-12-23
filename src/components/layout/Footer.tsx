import Link from 'next/link';

const LINKS = [
  ['/universities', 'Universities'],
  ['/compare', 'Compare'],
  ['/rankings/method', 'How scores work'],
  ['/static/how-verification-works', 'How reviews are checked'],
  ['/about', 'About'],
  ['/moderation', 'Moderation'],
  ['/takedown', 'Takedown request'],
  ['/terms', 'Terms'],
  ['/privacy', 'Privacy'],
];

export default function Footer() {
  return (
    <footer className="mx-auto max-w-[1080px] px-4 py-8 text-xs text-text-muted">
      <ul className="flex flex-wrap gap-x-4">
        {LINKS.map(([href, label]) => (
          <li key={href}>
            <Link href={href} className="inline-flex min-h-9 items-center hover:text-text">{label}</Link>
          </li>
        ))}
      </ul>
      <p className="mt-2">© 2026 UniVox PK</p>
    </footer>
  );
}
