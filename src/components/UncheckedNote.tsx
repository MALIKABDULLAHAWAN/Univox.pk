import { Info } from 'lucide-react';

/** Shown wherever a fee or scholarship is, until all of them are checked. */
export default function UncheckedNote({ className = '', children }: { className?: string; children?: React.ReactNode }) {
  return (
    <p className={`flex items-start gap-2 rounded-2xl border border-dashed border-text-muted/50 px-4 py-3 text-sm ${className}`}>
      <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
      <span>
        {children ?? <><strong>Many fees aren&apos;t listed or checked yet.</strong> Confirm the fee with the university before you decide.</>}
      </span>
    </p>
  );
}
