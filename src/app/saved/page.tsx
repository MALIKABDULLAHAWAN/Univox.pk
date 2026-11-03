'use client';

import { useState } from 'react';
import ScoreRing from '@/components/ui/ScoreRing';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Link from 'next/link';
import { Bookmark, ArrowRight, Trash2, ArrowLeft } from 'lucide-react';

export default function SavedPage() {
  const [savedUniversities, setSavedUniversities] = useState([
    {
      id: '1',
      name: 'LUMS - Lahore University of Management Sciences',
      city: 'Lahore',
      tier: 'Premium' as const,
      score: 94,
      feeRange: 'PKR 1,200,000 / year',
      reviewCount: 150,
      scholarship: 'NOP 100%',
    },
    {
      id: '2',
      name: 'NUST - National University of Sciences & Technology',
      city: 'Islamabad',
      tier: 'Mid-range' as const,
      score: 92,
      feeRange: 'PKR 420,000 / year',
      reviewCount: 128,
      scholarship: 'HEC + Merit',
    },
    {
      id: '4',
      name: 'FAST-NUCES',
      city: 'Lahore / Islamabad',
      tier: 'Mid-range' as const,
      score: 85,
      feeRange: 'PKR 380,000 / year',
      reviewCount: 95,
      scholarship: 'Merit-based',
    },
  ]);

  const handleRemove = (id: string) => {
    setSavedUniversities((prev) => prev.filter((u) => u.id !== id));
  };

  const getTierBadge = (tier: string) => {
    const colors = {
      'Budget-friendly': 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300',
      'Mid-range': 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
      'Premium': 'bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-300',
    };
    return colors[tier as keyof typeof colors];
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 lg:px-8 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-3">
            <Bookmark className="w-6 h-6 text-primary fill-primary/20" />
            <h1 className="text-3xl font-serif font-bold">Saved Universities</h1>
          </div>
          <p className="text-text-muted text-sm mt-1">
            Keep track of institutions you're considering for this admission cycle.
          </p>
        </div>

        {savedUniversities.length > 1 && (
          <Button href="/compare" variant="primary">
            Compare Saved ({savedUniversities.length})
          </Button>
        )}
      </div>

      {savedUniversities.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {savedUniversities.map((uni) => (
            <div
              key={uni.id}
              className="bg-surface border border-border rounded-[24px] p-6 shadow-sm flex flex-col justify-between hover:shadow-md transition-all group"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div>
                    <h3 className="font-serif text-xl font-bold group-hover:text-primary transition-colors">
                      <Link href={`/universities/${uni.id}`}>{uni.name}</Link>
                    </h3>
                    <p className="text-xs text-text-muted mt-1">{uni.city}</p>
                  </div>
                  <Badge className={getTierBadge(uni.tier)}>{uni.tier}</Badge>
                </div>

                <div className="flex items-center gap-4 my-6">
                  <ScoreRing score={uni.score} reviewCount={uni.reviewCount} size="md" />
                  <div>
                    <div className="text-sm font-bold text-text">{uni.feeRange}</div>
                    <div className="text-xs text-text-muted">{uni.reviewCount} verified reviews</div>
                    <div className="text-xs text-emerald-700 dark:text-emerald-400 font-medium mt-1">
                      {uni.scholarship}
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-border flex items-center justify-between">
                <Button variant="ghost" size="compact" onClick={() => handleRemove(uni.id)} className="text-text-muted hover:text-red-600">
                  <Trash2 className="w-4 h-4 mr-1" />
                  Remove
                </Button>
                <Link
                  href={`/universities/${uni.id}`}
                  className="text-xs font-semibold text-primary hover:underline inline-flex items-center gap-1"
                >
                  View Details <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-surface border border-border rounded-[32px] p-8 max-w-xl mx-auto space-y-4">
          <Bookmark className="w-12 h-12 text-text-muted mx-auto stroke-1" />
          <h2 className="text-2xl font-serif font-bold">No saved universities</h2>
          <p className="text-sm text-text-muted">
            You haven't saved any universities yet. Browse our verified listings and save options to compare later.
          </p>
          <div className="pt-2">
            <Button variant="primary" href="/universities">
              Browse Universities
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

