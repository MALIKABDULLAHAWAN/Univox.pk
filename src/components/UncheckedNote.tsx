import { Info } from 'lucide-react';

/** Shown wherever a fee or scholarship is, until they are checked. */
export default function UncheckedNote({ className = '' }: { className?: string }) {
  return (
    <p className={`flex items-start gap-2 rounded-2xl border border-dashed border-text-muted/50 px-4 py-3 text-sm ${className}`}>
      <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
      <span>
        <strong>Fees and scholarships aren&apos;t checked yet.</strong> Confirm them with the university before you decide.
      </span>
    </p>
  );
}
