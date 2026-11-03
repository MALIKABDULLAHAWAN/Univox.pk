'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';
import Button from '@/components/ui/Button';
import TextInput from '@/components/ui/TextInput';
import BudgetSlider from '@/components/ui/BudgetSlider';
import Chip from '@/components/ui/Chip';
import ScoreRing from '@/components/ui/ScoreRing';
import Badge from '@/components/ui/Badge';
import { Search, Award, Trophy, DollarSign } from 'lucide-react';

export default function RankingsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'name' | 'score' | 'fee' | 'reviews'>('score');
  const [filterCity, setFilterCity] = useState<string | null>(null);
  const [filterProgram, setFilterProgram] = useState<string | null>(null);
  const [budget, setBudget] = useState(1000000);

  const mockUniversities = [
    {
      id: '1',
      name: 'LUMS - Lahore University of Management Sciences',
      city: 'Lahore',
      tier: 'Premium' as const,
      score: 94,
      feeRange: 'PKR 1,200,000 / year',
      reviewCount: 150,
      department: 'Business & Management',
      rank: 1,
      breakdown: { cost: 35, reviews: 98, scholarship: 95, infra: 96 },
    },
    {
      id: '2',
      name: 'NUST - National University of Sciences & Technology',
      city: 'Islamabad',
      tier: 'Mid-range' as const,
      score: 92,
      feeRange: 'PKR 420,000 / year',
      reviewCount: 128,
      department: 'Engineering & Computer Science',
      rank: 2,
      breakdown: { cost: 85, reviews: 95, scholarship: 90, infra: 95 },
    },
    {
      id: '3',
      name: 'GIKI - Ghulam Ishaq Khan Institute',
      city: 'Topi, Swabi',
      tier: 'Premium' as const,
      score: 88,
      feeRange: 'PKR 850,000 / year',
      reviewCount: 42,
      department: 'Engineering',
      rank: 3,
      breakdown: { cost: 40, reviews: 90, scholarship: 88, infra: 93 },
    },
    {
      id: '4',
      name: 'FAST-NUCES',
      city: 'Lahore / Islamabad',
      tier: 'Mid-range' as const,
      score: 85,
      feeRange: 'PKR 380,000 / year',
      reviewCount: 95,
      department: 'Computer Science',
      rank: 4,
      breakdown: { cost: 88, reviews: 82, scholarship: 85, infra: 84 },
    },
    {
      id: '5',
      name: 'COMSATS University',
      city: 'Islamabad',
      tier: 'Budget-friendly' as const,
      score: 79,
      feeRange: 'PKR 180,000 / year',
      reviewCount: 67,
      department: 'Engineering & IT',
      rank: 5,
      breakdown: { cost: 98, reviews: 78, scholarship: 75, infra: 72 },
    },
  ];

  const filtered = mockUniversities.filter(u => 
    (!filterCity || u.city.includes(filterCity)) &&
    (!filterProgram || u.department.includes(filterProgram)) &&
    (parseInt(u.feeRange.replace(/[^0-9]/g, '')) <= budget)
  ).sort((a, b) => {
    if (sortBy === 'name') return a.name.localeCompare(b.name);
    if (sortBy === 'score') return b.score - a.score;
    if (sortBy === 'fee') {
      const aFee = parseInt(a.feeRange.replace(/[^0-9]/g, ''));
      const bFee = parseInt(b.feeRange.replace(/[^0-9]/g, ''));
      return aFee - bFee;
    }
    return b.reviewCount - a.reviewCount;
  });

  const getTierBadge = (tier: string) => {
    const colors = {
      'Budget-friendly': 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300',
      'Mid-range': 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
      'Premium': 'bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-300',
    };
    return colors[tier as keyof typeof colors];
  };

  const breakdownColors = {
    cost: 'text-emerald-600 dark:text-emerald-400',
    reviews: 'text-amber-600 dark:text-amber-400',
    scholarship: 'text-violet-600 dark:text-violet-400',
    infra: 'text-blue-600 dark:text-blue-400',
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-serif font-bold mb-2">Budget-Adjusted Rankings</h1>
        <p className="text-text-muted max-w-2xl">
          Universities ranked by a transparent score that combines cost, student reviews, scholarship availability, and infrastructure. Weights: 30% Cost, 35% Reviews, 15% Scholarships, 20% Infrastructure.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Controls Bar */}
        <div className="bg-surface border border-border rounded-[24px] p-6 shadow-sm mb-6 lg:mb-0">
          <div className="flex items-center gap-4">
            <Search className="w-4 h-4 text-text-muted" />
            <TextInput
              label="Search Universities"
              placeholder="e.g. LUMS, NUST, GIKI..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full"
            />
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
            <div className="space-y-2">
              <label className="text-xs font-medium text-text-muted">Sort by</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="w-full h-10 px-4 rounded-[12px] bg-surface border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="score">Score</option>
                <option value="name">Name</option>
                <option value="fee">Fee (Low to High)</option>
                <option value="reviews">Review Count</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-medium text-text-muted">City</label>
              <select
                value={filterCity ?? ''}
                onChange={(e) => setFilterCity(e.target.value || null)}
                className="w-full h-10 px-4 rounded-[12px] bg-surface border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="">All Cities</option>
                <option value="Islamabad">Islamabad</option>
                <option value="Lahore">Lahore</option>
                <option value="Rawalpindi">Rawalpindi</option>
                <option value="Peshawar">Peshawar</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-medium text-text-muted">Program</label>
              <select
                value={filterProgram ?? ''}
                onChange={(e) => setFilterProgram(e.target.value || null)}
                className="w-full h-10 px-4 rounded-[12px] bg-surface border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="">All Programs</option>
                <option value="Engineering">Engineering</option>
                <option value="Computer Science">Computer Science</option>
                <option value="Business">Business</option>
                <option value="IT">IT</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-medium text-text-muted">Budget</label>
              <BudgetSlider max={2000000} onChange={setBudget} defaultValue={1000000} />
            </div>
          </div>
        </div>

        {/* Ranking List */}
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-border pb-4">
            <h2 className="text-xl font-serif font-medium">Ranking List</h2>
            <Button variant="secondary" size="compact" href="/rankings/method">
              How this score works
            </Button>
          </div>

          {filtered.map((uni, idx) => (
            <div key={uni.id} className="bg-surface border border-border rounded-[24px] p-6 shadow-sm hover:shadow-md transition-all cursor-pointer">
              <div className="flex items-center justify-between gap-4 mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary-soft text-primary font-bold flex items-center justify-center text-sm">
                    {uni.rank}
                  </div>
                  <div>
                    <h3 className="font-semibold text-text">{uni.name}</h3>
                    <p className="text-sm text-text-muted">{uni.city} • {uni.department}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <ScoreRing score={uni.score} reviewCount={uni.reviewCount} size="sm" />
                  <div className="flex items-center gap-1 text-xs text-accent font-medium">
                    <Trophy className="w-3 h-3 fill-accent" />
                    #{uni.rank}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
                <div className="text-xs text-center">
                  <span className="block text-text-muted">Yearly Fee</span>
                  <span className="block text-sm font-bold">{uni.feeRange}</span>
                </div>
                <div className="text-xs text-center">
                  <span className="block text-text-muted">Verified Reviews</span>
                  <span className="block text-sm font-bold">{uni.reviewCount}+</span>
                </div>
                <div className="text-xs text-center">
                  <span className="block text-text-muted">Budget Tier</span>
                  <span className={cn('block text-sm font-bold', getTierBadge(uni.tier))}>
                    {uni.tier}
                  </span>
                </div>
              </div>
            </div>
          ))}

          {filtered.length === 0 && (
            <div className="text-center py-12 text-text-muted">
              <p>No universities match your filters.</p>
              <Button variant="secondary" size="compact">Clear Filters</Button>
            </div>
          )}
        </div>

        {/* Score Breakdown Panel */}
        <div className="bg-surface border border-border rounded-[24px] p-6 shadow-sm">
          <h2 className="text-xl font-serif font-medium mb-4">How the Score Works</h2>
          <div className="space-y-6">
            <div className="space-y-2">
              <h3 className="font-serif text-lg font-medium">Score Formula</h3>
              <p className="text-sm text-text-muted leading-relaxed">
                <strong>S = 0.30 C + 0.35 R + 0.15 H + 0.20 I</strong><br />
                C = Cost (lower fees score higher), R = Student Reviews, H = Scholarship Availability, I = Infrastructure
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="font-serif text-lg font-medium">Weighted Components</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-surface-muted rounded-2xl p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
                      30%
                    </div>
                    <div>
                      <div className="font-medium text-text">Cost (C)</div>
                      <p className="text-xs text-text-muted">Lower fees = higher score</p>
                    </div>
                  </div>
                  <p className="text-xs text-text-muted">Program-specific fee comparison (engineering ≠ BBA)</p>
                </div>
                <div className="bg-surface-muted rounded-2xl p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center font-bold">
                      35%
                    </div>
                    <div>
                      <div className="font-medium text-text">Reviews (R)</div>
                      <p className="text-xs text-text-muted">Bayesian average (5+ reviews required)</p>
                    </div>
                  </div>
                  <p className="text-xs text-text-muted">Weighted average of course ratings</p>
                </div>
                <div className="bg-surface-muted rounded-2xl p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-12 h-12 rounded-full bg-violet-100 text-violet-800 flex items-center justify-center font-bold">
                      15%
                    </div>
                    <div>
                      <div className="font-medium text-text">Scholarships (H)</div>
                      <p className="text-xs text-text-muted">% students receiving aid</p>
                    </div>
                  </div>
                  <p className="text-xs text-text-muted">Need-based + merit scholarships</p>
                </div>
                <div className="bg-surface-muted rounded-2xl p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-12 h-12 rounded-full bg-blue-100 text-blue-800 flex items-center justify-center font-bold">
                      20%
                    </div>
                    <div>
                      <div className="font-medium text-text">Infrastructure (I)</div>
                      <p className="text-xs text-text-muted">Labs, libraries, hostels, sports</p>
                    </div>
                  </div>
                  <p className="text-xs text-text-muted">Based on student ratings</p>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="font-serif text-lg font-medium">Budget Tiers</h3>
              <div className="flex flex-wrap gap-3">
                <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-800">Budget-friendly</Badge>
                <Badge className="bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950 dark:text-amber-300 dark:border-amber-800">Mid-range</Badge>
                <Badge className="bg-violet-100 text-violet-800 border-violet-200 dark:bg-violet-950 dark:text-violet-300 dark:border-violet-800">Premium</Badge>
              </div>
              <p className="text-xs text-text-muted mt-2">
                Tiers are percentile-based (bottom/middle/top third) and update automatically as data grows.
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="font-serif text-lg font-medium">Validation & Transparency</h3>
              <ul className="list-disc list-inside text-sm text-text-muted space-y-1">
                <li>Fees compared per program, not university-wide</li>
                <li>Every score shows its breakdown and last-verified date</li>
                <li>Budget filter beats weight — universities above your limit are hidden</li>
                <li>Minimum 5 verified reviews required before showing score</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
