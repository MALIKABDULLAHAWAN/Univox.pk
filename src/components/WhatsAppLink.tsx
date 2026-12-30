import { MessageCircle } from 'lucide-react';
import { siteUrl } from '@/lib/site';
import { cn } from '@/lib/utils';

/** A plain link that opens WhatsApp with the message written, so it needs no script. */
export default function WhatsAppLink({ text, path, children, className }: { text: string; path: string; children: React.ReactNode; className?: string }) {
  return (
    <a
      href={`https://wa.me/?text=${encodeURIComponent(`${text} ${siteUrl()}${path}`)}`}
      target="_blank"
      rel="noreferrer"
      className={cn('inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-border bg-surface px-5 text-sm font-bold text-text hover:bg-surface-muted', className)}
    >
      <MessageCircle className="h-4 w-4 shrink-0" aria-hidden /> {children}
    </a>
  );
}
