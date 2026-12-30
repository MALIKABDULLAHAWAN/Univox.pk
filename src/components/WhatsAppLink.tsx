import { siteUrl } from '@/lib/site';
import { cn } from '@/lib/utils';

/** A plain link that opens WhatsApp with the message written, so it needs no script. */
export default function WhatsAppLink({ text, path, children, className }: { text: string; path: string; children: React.ReactNode; className?: string }) {
  return (
    <a
      href={`https://wa.me/?text=${encodeURIComponent(`${text} ${siteUrl()}${path}`)}`}
      target="_blank"
      rel="noreferrer"
      className={cn('inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-border bg-surface px-5 text-sm font-semibold text-text hover:bg-surface-muted', className)}
    >
      {children}
    </a>
  );
}
