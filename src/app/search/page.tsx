'use client';

import { useSearchParams } from 'next/navigation';
import { useState, useMemo, Suspense } from 'react';
import UniversityCard from '@/components/UniversityCard';
import TextInput from '@/components/ui/TextInput';
import Chip from '@/components/ui/Chip';
import Button from '@/components/ui/Button';
import { Search as SearchIcon, SlidersHorizontal, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

const sampleUniversities = [
  {
    id: '1',
    name: 'LUMS - Lahore University of Management Sciences',
    city: 'Lahore',
    province: 'Punjab',
    tier: 'Premium' as const,
    score: 94,
    feeRange: 'PKR 1,200,000 / year',
    reviewCount: 150,
    scholarshipTag: 'NOP 100% Scholarship',
    programs: ['Computer Science', 'Business Administration', 'Economics', 'Electrical Engineering'],
  },
  {
    id: '2',
    name: 'NUST - National University of Sciences & Technology',
    city: 'Islamabad',
    province: 'Federal',
    tier: 'Mid-range' as const,
    score: 92,
    feeRange: 'PKR 420,000 / year',
    reviewCount: 128,
    scholarshipTag: 'HEC & Merit scholarships',
    programs: ['Computer Science', 'Software Engineering', 'Electrical Engineering', 'Mechanical Engineering'],
  },
  {
    id: '3',
    name: 'GIKI - Ghulam Ishaq Khan Institute',
    city: 'Topi, Swabi',
    province: 'Khyber Pakhtunkhwa',
    tier: 'Premium' as const,
    score: 88,
    feeRange: 'PKR 850,000 / year',
    reviewCount: 42,
    scholarshipTag: 'Need-based available',
    programs: ['Computer Science', 'Data Science', 'Mechanical Engineering', 'Materials Engineering'],
  },
  {
    id: '4',
    name: 'FAST-NUCES',
    city: 'Lahore / Islamabad',
    province: 'Punjab',
    tier: 'Mid-range' as const,
    score: 85,
    feeRange: 'PKR 380,000 / year',
    reviewCount: 95,
    scholarshipTag: 'Merit-based scholarships',
    programs: ['Computer Science', 'Software Engineering', 'Cyber Security', 'Artificial Intelligence'],
  },
  {
    id: '5',
    name: 'COMSATS University',
    city: 'Islamabad',
    province: 'Federal',
    tier: 'Budget-friendly' as const,
    score: 79,
    feeRange: 'PKR 180,000 / year',
    reviewCount: 67,
    scholarshipTag: 'Work-study available',
    programs: ['Computer Science', 'Software Engineering', 'Electrical Engineering', 'Business Administration'],
  },
  {
    id: '6',
    name: 'IBA - Institute of Business Administration',
    city: 'Karachi',
    province: 'Sindh',
    tier: 'Premium' as const,
    score: 91,
    feeRange: 'PKR 750,000 / year',
    reviewCount: 84,
    scholarshipTag: 'Talent Hunt 100%',
    programs: ['Business Administration', 'Computer Science', 'Accounting & Finance'],
  },
  {
    id: '7',
    name: 'UET Lahore',
    city: 'Lahore',
    province: 'Punjab',
    tier: 'Budget-friendly' as const,
    score: 76,
    feeRange: 'PKR 95,000 / year',
    reviewCount: 54,
    programs: ['Civil Engineering', 'Electrical Engineering', 'Mechanical Engineering', 'Computer Science'],
  },
];

function SearchContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const [query, setQuery] = useState(initialQuery);
  const [selectedCity, setSelectedCity] = useState<string | null>(null);
  const [selectedTier, setSelectedTier] = useState<string | null>(null);

  const cities = ['Islamabad', 'Lahore', 'Karachi', 'Topi, Swabi'];
  const tiers = ['Budget-friendly', 'Mid-range', 'Premium'];

  const results = useMemo(() => {
    return sampleUniversities.filter((uni) => {
      const q = query.toLowerCase().trim();
      const matchesQuery =
        !q ||
        uni.name.toLowerCase().includes(q) ||
        uni.city.toLowerCase().includes(q) ||
        uni.programs.some((p) => p.toLowerCase().includes(q));

      const matchesCity = !selectedCity || uni.city.includes(selectedCity);
      const matchesTier = !selectedTier || uni.tier === selectedTier;

      return matchesQuery && matchesCity && matchesTier;
    });
  }, [query, selectedCity, selectedTier]);

  return (
    <div className="max-w-[1280px] mx-auto px-4 lg:px-8 py-8">
      {/* Search Bar & Header */}
      <div className="mb-8 space-y-4">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-text-muted hover:text-text transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </Link>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex-1 max-w-xl">
            <div className="relative">
              <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search universities, cities, or programs..."
                className="w-full h-12 pl-12 pr-4 rounded-full border border-border bg-surface text-text focus:outline-none focus:ring-2 focus:ring-primary shadow-sm"
              />
            </div>
          </div>
          <span className="text-sm text-text-muted font-medium">
            Found {results.length} {results.length === 1 ? 'university' : 'universities'}
          </span>
        </div>

        {/* Quick Filter Chips */}
        <div className="flex flex-wrap items-center gap-2 pt-2">
          <span className="text-xs font-medium text-text-muted mr-1">City:</span>
          {cities.map((city) => (
            <Chip
              key={city}
              label={city}
              selected={selectedCity === city}
              onClick={() => setSelectedCity(selectedCity === city ? null : city)}
            />
          ))}

          <div className="h-4 w-px bg-border mx-2 hidden sm:block" />

          <span className="text-xs font-medium text-text-muted mr-1">Tier:</span>
          {tiers.map((tier) => (
            <Chip
              key={tier}
              label={tier}
              selected={selectedTier === tier}
              onClick={() => setSelectedTier(selectedTier === tier ? null : tier)}
            />
          ))}

          {(selectedCity || selectedTier || query) && (
            <button
              onClick={() => {
                setSelectedCity(null);
                setSelectedTier(null);
                setQuery('');
              }}
              className="text-xs text-primary font-medium hover:underline ml-2"
            >
              Reset all
            </button>
          )}
        </div>
      </div>

      {/* Results Grid */}
      {results.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {results.map((uni) => (
            <Link key={uni.id} href={`/universities/${uni.id}`} className="block group">
              <UniversityCard {...uni} className="group-hover:border-primary/40 transition-all h-full" />
            </Link>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-surface border border-border rounded-[32px] p-8 max-w-xl mx-auto space-y-4">
          <SearchIcon className="w-12 h-12 text-text-muted mx-auto stroke-1" />
          <h2 className="text-2xl font-serif font-bold">No universities found</h2>
          <p className="text-sm text-text-muted">
            We couldn't find any universities matching "{query}". Try adjusting your search or clear applied filters.
          </p>
          <div className="pt-2">
            <Button
              variant="secondary"
              onClick={() => {
                setQuery('');
                setSelectedCity(null);
                setSelectedTier(null);
              }}
            >
              Clear Search
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="max-w-[1280px] mx-auto px-4 py-16 text-center text-text-muted">Loading search...</div>}>
      <SearchContent />
    </Suspense>
  );
}

