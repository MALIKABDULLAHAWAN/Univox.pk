import { Fragment } from 'react';
import Link from 'next/link';

/** The way back up. The last step is the page you are on. */
export default function Breadcrumb({ trail, here }: { trail: { href: string; label: string; full?: string }[]; here: string }) {
  return (
    <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-x-2 text-sm text-text-muted">
      {trail.map((step) => (
        <Fragment key={step.href}>
          <Link href={step.href} aria-label={step.full} title={step.full} className="inline-flex min-h-8 items-center font-semibold hover:text-text">
            {step.label}
          </Link>
          <span aria-hidden>/</span>
        </Fragment>
      ))}
      <span aria-current="page" className="min-w-0 text-text">{here}</span>
    </nav>
  );
}
