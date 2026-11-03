'use client';

import { cn } from '@/lib/utils';
import { Check, X } from 'lucide-react';

type ChipProps = {
  label: string;
  selected?: boolean;
  removable?: boolean;
  disabled?: boolean;
  onClick?: () => void;
  onRemove?: () => void;
  className?: string;
};

export default function Chip({
  label,
  selected = false,
  removable = false,
  disabled = false,
  onClick,
  onRemove,
  className,
}: ChipProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={cn(
        'inline-flex items-center gap-1.5 h-9 px-4 rounded-full text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-50 disabled:cursor-not-allowed',
        selected
          ? 'bg-primary-soft text-primary border border-primary/30'
          : 'bg-surface-muted text-text hover:bg-border/50 border border-border',
        className
      )}
    >
      {selected && <Check className="w-4 h-4 text-primary" />}
      <span>{label}</span>
      {removable && (
        <span
          role="button"
          onClick={(e) => {
            e.stopPropagation();
            onRemove?.();
          }}
          className="ml-1 hover:text-red-600 rounded-full p-0.5"
        >
          <X className="w-3.5 h-3.5" />
        </span>
      )}
    </button>
  );
}
