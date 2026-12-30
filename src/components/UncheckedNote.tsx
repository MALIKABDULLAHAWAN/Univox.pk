/** Shown wherever a fee or scholarship is, until all of them are checked. */
export default function UncheckedNote({ className = '', children }: { className?: string; children?: React.ReactNode }) {
  return (
    <p className={`text-sm text-text-muted ${className}`}>
      {children ?? 'Many fees aren\u2019t listed or checked yet. Confirm the fee with the university before you decide.'}
    </p>
  );
}
