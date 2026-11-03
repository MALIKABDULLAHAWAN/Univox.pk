'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';
import Button from '@/components/ui/Button';
import TextInput from '@/components/ui/TextInput';
import ScoreRing from '@/components/ui/ScoreRing';
import Badge from '@/components/ui/Badge';
import { Search, ArrowLeft, Award, DollarSign, Users } from 'lucide-react';
import Link from 'next/link';

export default function ComparePage() {
  const [selectedUniversities, setSelectedUniversities] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  const mockUniversities = [
    {
      id: '1',
      name: 'LUMS',
      city: 'Lahore',
      tier: 'Premium',
      score: 94,
      feeRange: 'PKR 1,200,000 / year',
      reviewCount: 150,
      scholarship: 'NOP 100%',
    },
    {
      id: '2',
      name: 'NUST',
      city: 'Islamabad',
      tier: 'Mid-range',
      score: 92,
      feeRange: 'PKR 420,000 / year',
      reviewCount: 128,
      scholarship: 'HEC + Merit',
    },
    {
      id: '3',
      name: 'GIKI',
      city: 'Topi, Swabi',
      tier: 'Premium',
      score: 88,
      feeRange: 'PKR 850,000 / year',
      reviewCount: 42,
      scholarship: 'Need-based',
    },
    {
      id: '4',
      name: 'FAST',
      city: 'Lahore / Islamabad',
      tier: 'Mid-range',
      score: 85,
      feeRange: 'PKR 380,000 / year',
      reviewCount: 95,
      scholarship: 'Merit-based',
    },
    {
      id: '5',
      name: 'COMSATS',
      city: 'Islamabad',
      tier: 'Budget-friendly',
      score: 79,
      feeRange: 'PKR 180,000 / year',
      reviewCount: 67,
      scholarship: 'Work-study',
    },
  ];

  const filteredUniversities = mockUniversities.filter(u =>
    u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.city.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const findUniversity = (id: string) => mockUniversities.find(u => u.id === id);

  const addToCompare = (id: string) => {
    if (selectedUniversities.includes(id)) {
      setSelectedUniversities(selectedUniversities.filter(v => v !== id));
    } else if (selectedUniversities.length < 3) {
      setSelectedUniversities([...selectedUniversities, id]);
    }
  };

  const comparisonData = selectedUniversities
    .map(id => findUniversity(id))
    .filter((u): u is NonNullable<typeof u> => Boolean(u));

  return (
    <div className="max-w-[1280px] mx-auto px-4 lg:px-8 py-8">
      <div className="mb-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <h1 className="text-3xl font-serif font-bold">Compare Universities</h1>
            <p className="text-sm text-text-muted">Put up to 3 universities side by side</p>
          </div>
          <TextInput
            label="Search Universities"
            placeholder="Search by name or city..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full max-w-xs"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Available Universities */}
        <div className="space-y-4">
          <h2 className="text-xl font-serif font-medium mb-4">Available Universities</h2>
          {filteredUniversities.length > 0 ? (
            <div className="space-y-4">
              {filteredUniversities.map((uni) => (
                <div
                  key={uni.id}
                  className={cn(
                    'bg-surface border border-border rounded-[24px] p-6 shadow-sm hover:shadow-md transition-all cursor-pointer',
                    selectedUniversities.includes(uni.id) ? 'border-primary bg-primary-soft/10' : ''
                  )}
                  onClick={() => addToCompare(uni.id)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary-soft text-primary flex items-center justify-center font-bold text-sm">
                        {uni.tier === 'Premium' ? 'P' : uni.tier === 'Mid-range' ? 'M' : 'B'}
                      </div>
                      <div>
                        <h3 className="font-semibold text-text">{uni.name}</h3>
                        <p className="text-sm text-text-muted">{uni.city} • {uni.feeRange}</p>
                      </div>
                    </div>
                    <ScoreRing score={uni.score} reviewCount={uni.reviewCount} size="sm" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-text-muted">
              <p>No universities found</p>
            </div>
          )}
        </div>

        {/* Comparison Table */}
        {comparisonData.length > 0 && (
          <div className="sticky top-16">
            <div className="bg-surface border border-border rounded-[24px] p-6 lg:p-8 shadow-sm max-h-[80vh] overflow-y-auto">
              <h2 className="text-xl font-serif font-medium mb-6">Comparison</h2>

              <div className="space-y-8">
                {/* Header Row */}
                <div className="flex gap-4 text-xs font-medium text-text-muted uppercase tracking-wider mb-6">
                  <div className="w-48 flex-initial">Aspect</div>
                  {comparisonData.map((uni) => (
                    <div key={uni.id} className="text-center w-20">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-primary-soft text-primary flex items-center justify-center font-bold text-xs uppercase">
                          {uni.tier === 'Premium' ? 'P' : uni.tier === 'Mid-range' ? 'M' : 'B'}
                        </div>
                        <div className="text-sm font-medium">{uni.name}</div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Score Row */}
                <div className="flex gap-4 py-4 border-t border-b border-border">
                  <div className="w-48 flex-initial">Overall Score</div>
                  {comparisonData.map((uni) => (
                    <div key={uni.id} className="text-center w-20">
                      <div className="flex flex-col items-center">
                        <ScoreRing score={uni.score} reviewCount={uni.reviewCount} size="sm" />
                        <span className="mt-1 text-sm font-bold">{uni.score}</span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Fee Row */}
                <div className="flex gap-4 py-4 border-b border-border">
                  <div className="w-48 flex-initial">Yearly Fee</div>
                  {comparisonData.map((uni) => (
                    <div key={uni.id} className="text-center w-20">
                      <Badge className={uni.tier === 'Budget-friendly' ? 'bg-emerald-100 text-emerald-800' : uni.tier === 'Mid-range' ? 'bg-amber-100 text-amber-800' : 'bg-violet-100 text-violet-800'}>{uni.tier}</Badge>
                      <p className="mt-1 text-xs font-bold text-text">{uni.feeRange}</p>
                    </div>
                  ))}
                </div>

                {/* Reviews Row */}
                <div className="flex gap-4 py-4 border-b border-border">
                  <div className="w-48 flex-initial">Verified Reviews</div>
                  {comparisonData.map((uni) => (
                    <div key={uni.id} className="text-center w-20">
                      <span className="text-sm font-bold text-text">{uni.reviewCount}+</span>
                    </div>
                  ))}
                </div>

                {/* Scholarships Row */}
                <div className="flex gap-4 py-4 border-b border-border">
                  <div className="w-48 flex-initial">Scholarships</div>
                  {comparisonData.map((uni) => (
                    <div key={uni.id} className="text-center w-20">
                      <span className="text-sm font-bold text-text">{uni.scholarship}</span>
                    </div>
                  ))}
                </div>

                {/* Program / City */}
                <div className="flex gap-4 py-4">
                  <div className="w-48 flex-initial">City</div>
                  {comparisonData.map((uni) => (
                    <div key={uni.id} className="text-center w-20">
                      <span className="text-sm font-bold text-text">{uni.city}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-8 flex justify-end">
                <Button variant="secondary" size="compact">Save Comparison</Button>
                <Button variant="secondary" size="compact" className="ml-4">
                  Share Comparison
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
