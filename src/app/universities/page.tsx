'use client';

import { useState, useEffect } from 'react';
import UniversityCard from '@/components/UniversityCard';
import BudgetSlider from '@/components/ui/BudgetSlider';
import Chip from '@/components/ui/Chip';
import Button from '@/components/ui/Button';
import { SlidersHorizontal } from 'lucide-react';
import Skeleton from '@/components/ui/Skeleton';

const mockUniversities = [
  {
    id: '1',
    name: 'GIKI - Ghulam Ishaq Khan Institute',
    city: 'Topi, Swabi',
    tier: 'Premium' as const,
    score: 88,
    feeRange: 'PKR 850,000 / year',
    reviewCount: 42,
    scholarshipTag: 'Need-based available',
  },
  {
    id: '2',
    name: 'NUST - National University of Sciences & Technology',
    city: 'Islamabad',
    tier: 'Mid-range' as const,
    score: 92,
    feeRange: 'PKR 420,000 / year',
    reviewCount: 128,
    scholarshipTag: 'HEC & Merit scholarships',
  },
  {
    id: '3',
    name: 'FAST-NUCES',
    city: 'Lahore / Islamabad',
    tier: 'Mid-range' as const,
    score: 85,
    feeRange: 'PKR 380,000 / year',
    reviewCount: 95,
  },
  {
    id: '4',
    name: 'COMSATS University',
    city: 'Islamabad',
    tier: 'Budget-friendly' as const,
    score: 79,
    feeRange: 'PKR 180,000 / year',
    reviewCount: 67,
    scholarshipTag: 'Work-study available',
  },
  {
    id: '5',
    name: 'LUMS - Lahore University of Management Sciences',
    city: 'Lahore',
    tier: 'Premium' as const,
    score: 94,
    feeRange: 'PKR 1,200,000 / year',
    reviewCount: 150,
    scholarshipTag: 'NOP 100% Scholarship',
  },
  {
    id: '6',
    name: 'UET Lahore',
    city: 'Lahore',
    tier: 'Budget-friendly' as const,
    score: 76,
    feeRange: 'PKR 95,000 / year',
    reviewCount: 54,
  },
];

export default function BrowseUniversitiesPage() {
  const [selectedCity, setSelectedCity] = useState<string | null>(null);
  const [selectedTier, setSelectedTier] = useState<string | null>(null);
  const [maxBudget, setMaxBudget] = useState(1500000);
  const [loading, setLoading] = useState(false);

  const cities = ['Islamabad', 'Lahore', 'Rawalpindi', 'Peshawar', 'Karachi'];
  const tiers = ['Budget-friendly', 'Mid-range', 'Premium'];

  const activeFilters = [
    ...(selectedCity ? [{ key: 'city', label: selectedCity, clear: () => setSelectedCity(null) }] : []),
    ...(selectedTier ? [{ key: 'tier', label: selectedTier, clear: () => setSelectedTier(null) }] : []),
  ];

  // Simulate loading for demo
  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => setLoading(false), 1500);
    return () => clearTimeout(timer);
  }, [selectedCity, selectedTier, maxBudget]);

  const filteredUniversities = mockUniversities.filter(u => {
    if (selectedCity && !u.city.includes(selectedCity)) return false;
    if (selectedTier && u.tier !== selectedTier) return false;
    const feeAmount = parseInt(u.feeRange.replace(/[^0-9]/g, ''));
    return feeAmount <= maxBudget;
  });

  return (
    <div className="max-w-[1280px] mx-auto px-4 lg:px-8 py-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-serif font-bold">Universities in Pakistan</h1>
          <p className="text-text-muted text-sm mt-1">
            Browse universities sorted by verified student reviews and transparent budget tiers.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="secondary" className="md:hidden">
            <SlidersHorizontal className="w-4 h-4 mr-2" />
            Filters
          </Button>
          <span className="text-sm text-text-muted font-medium">
            Showing {filteredUniversities.length} universities
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-8">
        {/* Filter Sidebar */}
        <aside className="hidden lg:flex flex-col gap-6 p-6 bg-surface border border-border rounded-[24px] h-fit sticky top-24">
          <h2 className="font-serif text-lg font-medium">Filter Results</h2>

          <BudgetSlider onChange={(val) => setMaxBudget(val)} />

          <div className="border-t border-border pt-4">
            <h3 className="text-sm font-medium mb-3">City</h3>
            <div className="flex flex-wrap gap-2">
              {cities.map((city) => (
                <Chip
                  key={city}
                  label={city}
                  selected={selectedCity === city}
                  onClick={() => setSelectedCity(selectedCity === city ? null : city)}
                />
              ))}
            </div>
          </div>

          <div className="border-t border-border pt-4">
            <h3 className="text-sm font-medium mb-3">Budget Tier</h3>
            <div className="flex flex-col gap-2">
              {tiers.map((tier) => (
                <Chip
                  key={tier}
                  label={tier}
                  selected={selectedTier === tier}
                  onClick={() => setSelectedTier(selectedTier === tier ? null : tier)}
                />
              ))}
            </div>
          </div>
        </aside>

        {/* Main Grid */}
        <main className="flex flex-col gap-6">
          {/* Active Filter Chips */}
          {activeFilters.length > 0 && (
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs text-text-muted">Active filters:</span>
              {activeFilters.map((f) => (
                <Chip key={f.key} label={f.label} selected removable onRemove={f.clear} />
              ))}
              <button
                onClick={() => {
                  setSelectedCity(null);
                  setSelectedTier(null);
                }}
                className="text-xs text-primary font-medium hover:underline ml-2"
              >
                Clear all
              </button>
            </div>
          )}

          {/* Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {loading ? (
              Array(6).fill(null).map((_, i) => (
                <UniversityCard
                  key={i}
                  name="Loading..."
                  city="Loading..."
                  tier="Budget-friendly"
                  score={0}
                  feeRange="PKR 0 / year"
                  reviewCount={0}
                  loading
                />
              ))
            ) : (
              filteredUniversities.map((uni) => (
                <UniversityCard key={uni.id} {...uni} />
              ))
            )}
          </div>

          <div className="flex justify-center mt-8">
            <Button variant="secondary" size="large">
              Show More Universities
            </Button>
          </div>
        </main>
      </div>
    </div>
  );
}
