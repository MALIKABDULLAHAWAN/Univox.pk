import { shortName } from '@/lib/labels';
import { cn } from '@/lib/utils';

// Each university keeps one color everywhere. Every pair passes contrast.
const COLORS = [
  'bg-[#2f3ef0] text-white',
  'bg-[#d4f53c] text-[#14170a]',
  'bg-[#ff6a45] text-[#1d0a04]',
  'bg-[#0b6e5a] text-white',
  'bg-[#7b2d8e] text-white',
  'bg-[#ffc933] text-[#1f1600]',
  'bg-[#1d1f2b] text-white ring-1 ring-inset ring-white/20',
];

const SIZES = {
  sm: 'h-11 w-11 rounded-2xl text-xs',
  md: 'h-16 w-16 rounded-3xl text-sm',
  lg: 'h-24 w-24 rounded-[32px] text-xl',
};

export default function Avatar({ name, slug, size = 'sm' }: { name: string; slug: string; size?: keyof typeof SIZES }) {
  const hash = [...slug].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);
  return (
    <span aria-hidden className={cn('grid shrink-0 place-items-center font-display font-extrabold tracking-tight', SIZES[size], COLORS[hash % COLORS.length])}>
      {shortName(name)}
    </span>
  );
}
