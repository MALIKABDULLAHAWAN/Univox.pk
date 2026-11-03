'use client';

import { useState } from 'react';
import Badge from '@/components/ui/Badge';
import { ThumbsUp, ThumbsDown, Flag, Star } from 'lucide-react';
import { cn } from '@/lib/utils';

type ReviewCardProps = {
  pseudonym: string;
  initials: string;
  isVerified?: boolean;
  hasEvidence?: boolean;
  isConfirmed?: boolean;
  rating: number;
  text: string;
  upvotes?: number;
  downvotes?: number;
  className?: string;
};

export default function ReviewCard({
  pseudonym,
  initials,
  isVerified = true,
  hasEvidence = false,
  isConfirmed = false,
  rating,
  text,
  upvotes = 0,
  downvotes = 0,
  className,
}: ReviewCardProps) {
  const [expanded, setExpanded] = useState(false);
  const isLong = text.length > 280;

  return (
    <div className={cn('bg-surface border border-border rounded-[24px] p-6 shadow-sm flex flex-col gap-4', className)}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary-soft text-primary font-bold flex items-center justify-center text-sm">
            {initials}
          </div>
          <div>
            <h4 className="font-medium text-sm text-text">{pseudonym}</h4>
            <div className="flex gap-1.5 mt-1 flex-wrap">
              {isVerified && <Badge type="verified" />}
              {hasEvidence && <Badge type="evidence" />}
              {isConfirmed && <Badge type="confirmed" />}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 text-accent">
          <Star className="w-4 h-4 fill-accent" />
          <span className="font-bold text-sm text-text">{rating.toFixed(1)}</span>
        </div>
      </div>

      <p className={cn('text-sm text-text leading-relaxed', !expanded && isLong && 'line-clamp-4')}>
        {text}
      </p>

      {isLong && (
        <button
          onClick={() => setExpanded(!expanded)}
          className="text-xs font-medium text-primary hover:underline text-left -mt-2"
        >
          {expanded ? 'Show less' : 'Read more'}
        </button>
      )}

      <div className="flex items-center justify-between pt-2 border-t border-border text-text-muted text-xs">
        <div className="flex items-center gap-4">
          <button className="flex items-center gap-1 hover:text-text transition-colors">
            <ThumbsUp className="w-4 h-4" />
            <span>{upvotes}</span>
          </button>
          <button className="flex items-center gap-1 hover:text-text transition-colors">
            <ThumbsDown className="w-4 h-4" />
            <span>{downvotes}</span>
          </button>
        </div>

        <button className="flex items-center gap-1 hover:text-red-600 transition-colors">
          <Flag className="w-4 h-4" />
          <span>Flag</span>
        </button>
      </div>
    </div>
  );
}
