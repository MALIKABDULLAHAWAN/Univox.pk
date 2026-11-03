'use client';

import { useState } from 'react';
import ScoreRing from '@/components/ui/ScoreRing';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import ReviewCard from '@/components/ReviewCard';
import TextInput from '@/components/ui/TextInput';
import { Building2, Award, BookOpen, DollarSign, Search, ExternalLink } from 'lucide-react';

export default function UniversityDetailPage({ params }: { params: { id: string } }) {
  const [activeTab, setActiveTab] = useState<'overview' | 'reviews' | 'fees' | 'departments'>('overview');
  const [deptSearch, setDeptSearch] = useState('');

  // Mock university data
  const university = {
    name: 'NUST - National University of Sciences & Technology',
    city: 'Islamabad',
    tier: 'Mid-range',
    score: 92,
    reviewCount: 128,
    feeRange: 'PKR 400,000 – 550,000 / year',
    description: 'NUST is a premier research university in Pakistan, renowned for engineering, computer science, and business administration programs.',
    breakdown: {
      cost: 88,
      reviews: 95,
      scholarships: 90,
      infrastructure: 95,
    },
    departments: [
      { name: 'School of Electrical Engineering & Computer Science (SEECS)', rank: '1st of 15', score: 95, reviews: 45, fee: 'PKR 450,000/yr' },
      { name: 'NUST Business School (NBS)', rank: '3rd of 12', score: 89, reviews: 32, fee: 'PKR 500,000/yr' },
      { name: 'School of Mechanical & Manufacturing Engineering (SMME)', rank: '2nd of 10', score: 91, reviews: 28, fee: 'PKR 420,000/yr' },
    ],
    fees: [
      { program: 'BS Computer Science', fee: 'PKR 450,000 / year', updated: 'Oct 2026', source: 'https://nust.edu.pk/admissions/fees' },
      { program: 'BS Electrical Engineering', fee: 'PKR 450,000 / year', updated: 'Oct 2026', source: 'https://nust.edu.pk/admissions/fees' },
      { program: 'BBA', fee: 'PKR 500,000 / year', updated: 'Sep 2026', source: 'https://nust.edu.pk/admissions/fees' },
    ],
    reviews: [
      {
        id: '1',
        pseudonym: 'CyberKnight',
        initials: 'CK',
        rating: 4.8,
        text: 'SEECS labs and faculty are world-class. The curriculum is rigorous, and internships are well supported by the career office.',
        upvotes: 24,
        downvotes: 1,
        isVerified: true,
        hasEvidence: true,
        isConfirmed: true,
      },
      {
        id: '2',
        pseudonym: 'CodeNinja',
        initials: 'CN',
        rating: 4.5,
        text: 'Great campus life in H-12 Islamabad. Hostel facilities are decent, though dining options can get crowded during peak hours.',
        upvotes: 15,
        downvotes: 2,
        isVerified: true,
        hasEvidence: false,
        isConfirmed: true,
      },
    ],
  };

  const filteredDepts = university.departments.filter(d => 
    d.name.toLowerCase().includes(deptSearch.toLowerCase())
  );

  return (
    <div className="max-w-[1280px] mx-auto px-4 lg:px-8 py-8">
      {/* Header */}
      <div className="bg-surface border border-border rounded-[24px] p-6 lg:p-8 mb-8 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 rounded-2xl bg-primary-soft text-primary flex items-center justify-center font-serif text-2xl font-bold shrink-0">
              {university.name.substring(0, 2)}
            </div>
            <div>
              <div className="flex items-center gap-3 flex-wrap mb-1">
                <span className="text-xs px-3 py-1 rounded-full font-medium bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                  {university.tier}
                </span>
                <span className="text-sm text-text-muted">{university.city}</span>
              </div>
              <h1 className="text-2xl lg:text-3xl font-serif font-bold">{university.name}</h1>
              <p className="text-sm text-text-muted mt-1">{university.feeRange}</p>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="flex items-center gap-3">
              <ScoreRing score={university.score} reviewCount={university.reviewCount} size="lg" />
              <div>
                <div className="text-xs text-text-muted">Overall Score</div>
                <div className="text-sm font-bold">{university.reviewCount} verified reviews</div>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <Button size="default">Write a Review</Button>
              <Button variant="secondary" size="default">Compare</Button>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 border-b border-border mt-8 overflow-x-auto">
          {[
            { id: 'overview', label: 'Overview', icon: Building2 },
            { id: 'reviews', label: 'Student Reviews', icon: Award },
            { id: 'fees', label: 'Fees & Scholarships', icon: DollarSign },
            { id: 'departments', label: 'Departments', icon: BookOpen },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-6 py-3 font-medium text-sm border-b-2 transition-colors whitespace-nowrap ${
                  isActive ? 'border-primary text-primary' : 'border-transparent text-text-muted hover:text-text'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="bg-surface border border-border rounded-[24px] p-6 shadow-sm">
                <h3 className="font-serif text-xl font-medium mb-3">About the University</h3>
                <p className="text-text leading-relaxed">{university.description}</p>
              </div>

              <div className="bg-surface border border-border rounded-[24px] p-6 shadow-sm">
                <h3 className="font-serif text-xl font-medium mb-4">Score Breakdown</h3>
                <div className="space-y-4">
                  {[
                    { label: 'Cost & Affordability (C)', val: university.breakdown.cost },
                    { label: 'Student Reviews (R)', val: university.breakdown.reviews },
                    { label: 'Scholarship Availability (H)', val: university.breakdown.scholarships },
                    { label: 'Infrastructure & Labs (I)', val: university.breakdown.infrastructure },
                  ].map((item) => (
                    <div key={item.label} className="space-y-1">
                      <div className="flex justify-between text-sm">
                        <span className="font-medium">{item.label}</span>
                        <span className="font-bold text-primary">{item.val}/100</span>
                      </div>
                      <div className="w-full h-2.5 bg-surface-muted rounded-full overflow-hidden">
                        <div className="h-full bg-primary rounded-full" style={{ width: `${item.val}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center mb-2">
                <h3 className="font-serif text-xl font-medium">Verified Reviews ({university.reviews.length})</h3>
                <Button size="compact">Write Review</Button>
              </div>
              {university.reviews.map((rev) => (
                <ReviewCard key={rev.id} {...rev} />
              ))}
            </div>
          )}

          {activeTab === 'fees' && (
            <div className="bg-surface border border-border rounded-[24px] p-6 shadow-sm space-y-6">
              <h3 className="font-serif text-xl font-medium">Program Fee Schedule</h3>
              <div className="divide-y divide-border">
                {university.fees.map((f, i) => (
                  <div key={i} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <div className="font-medium text-text">{f.program}</div>
                      <div className="text-xs text-text-muted">Last verified: {f.updated}</div>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="font-bold text-primary">{f.fee}</span>
                      <a href={f.source} target="_blank" rel="noreferrer" className="text-xs text-text-muted hover:text-primary flex items-center gap-1">
                        <span>Source</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'departments' && (
            <div className="space-y-6">
              <TextInput
                label="Search Departments"
                placeholder="e.g. Computer Science, Business, Mechanical..."
                value={deptSearch}
                onChange={(e) => setDeptSearch(e.target.value)}
              />

              <div className="space-y-4">
                {filteredDepts.map((d, i) => (
                  <div key={i} className="bg-surface border border-border rounded-[20px] p-5 flex items-center justify-between hover:border-primary transition-colors cursor-pointer">
                    <div className="flex items-center gap-4">
                      <ScoreRing score={d.score} reviewCount={d.reviews} size="sm" />
                      <div>
                        <h4 className="font-medium text-text">{d.name}</h4>
                        <p className="text-xs text-text-muted mt-0.5">Ranked {d.rank} · {d.reviews} reviews · {d.fee}</p>
                      </div>
                    </div>
                    <Button variant="secondary" size="compact">View Dept</Button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <div className="bg-surface border border-border rounded-[24px] p-6 shadow-sm">
            <h3 className="font-serif text-lg font-medium mb-3">Quick Facts</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between py-2 border-b border-border">
                <span className="text-text-muted">Campus Location</span>
                <span className="font-medium">H-12, Islamabad</span>
              </div>
              <div className="flex justify-between py-2 border-b border-border">
                <span className="text-text-muted">Established</span>
                <span className="font-medium">1991</span>
              </div>
              <div className="flex justify-between py-2 border-b border-border">
                <span className="text-text-muted">Student Population</span>
                <span className="font-medium">15,000+</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-text-muted">Scholarships</span>
                <span className="font-medium text-emerald-700 dark:text-emerald-400">Available</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
