'use client';

import { useState } from 'react';
import ScoreRing from '@/components/ui/ScoreRing';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import ReviewCard from '@/components/ReviewCard';
import TextInput from '@/components/ui/TextInput';
import { BookOpen, Users, Info, ArrowLeft, Star, Clock, Filter, Search, Award } from 'lucide-react';
import Link from 'next/link';

export default function DepartmentDetailPage({ params }: { params: { id: string, deptId: string } }) {
  const [viewMode, setViewMode] = useState<'courses' | 'instructors'>('courses');
  const [searchQuery, setSearchQuery] = useState('');

  // Mock department data
  const department = {
    name: 'Computer Science',
    university: 'NUST - SEECS',
    score: 95,
    rank: '1st of 15',
    reviewCount: 45,
    feeRange: 'PKR 450,000 / year',
    overview: {
      curriculum: 92,
      labs: 98,
      teaching: 94,
    },
    courses: [
      { id: 'cs101', code: 'CS-101', title: 'Introduction to Computing', rating: 4.5, reviews: 12, difficulty: 'Medium' },
      { id: 'cs201', code: 'CS-201', title: 'Data Structures & Algorithms', rating: 4.8, reviews: 18, difficulty: 'Hard' },
      { id: 'cs301', code: 'CS-301', title: 'Operating Systems', rating: 4.2, reviews: 8, difficulty: 'Hard' },
    ],
    instructors: [
      { id: 'inst1', name: 'Dr. Arshad Ali', title: 'Professor', rating: 4.9, reviews: 22, courses: ['CS-101', 'CS-201'] },
      { id: 'inst2', name: 'Dr. Rafia Mumtaz', title: 'Associate Professor', rating: 4.7, reviews: 15, courses: ['CS-301'] },
    ],
    recentReviews: [
      {
        id: 'r1',
        pseudonym: 'AlgoMaster',
        initials: 'AM',
        rating: 5.0,
        text: 'The CS department at SEECS is top-notch. The labs are equipped with high-end machines and the GPU cluster is a huge plus for AI research.',
        upvotes: 12,
        isVerified: true,
        isConfirmed: true,
      }
    ]
  };

  const filteredItems = viewMode === 'courses' 
    ? department.courses.filter(c => c.title.toLowerCase().includes(searchQuery.toLowerCase()) || c.code.toLowerCase().includes(searchQuery.toLowerCase()))
    : department.instructors.filter(i => i.name.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <div className="max-w-[1280px] mx-auto px-4 lg:px-8 py-8">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-2 text-xs text-text-muted mb-6">
        <Link href="/universities" className="hover:text-primary">Universities</Link>
        <span>/</span>
        <Link href={`/universities/${params.id}`} className="hover:text-primary">NUST</Link>
        <span>/</span>
        <span className="text-text font-medium">{department.name}</span>
      </nav>

      {/* Header */}
      <div className="bg-surface border border-border rounded-[24px] p-6 lg:p-8 mb-8 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <Link href={`/universities/${params.id}`} className="p-2 rounded-full hover:bg-surface-muted transition-colors mt-1">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <h1 className="text-2xl lg:text-3xl font-serif font-bold">{department.name}</h1>
              <p className="text-sm text-text-muted mt-1">{department.university} · {department.feeRange}</p>
              <div className="flex items-center gap-2 mt-2">
                <Badge type="verified" />
                <span className="text-xs font-bold text-primary">Ranked {department.rank}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="flex items-center gap-3">
              <ScoreRing score={department.score} reviewCount={department.reviewCount} size="lg" />
              <div>
                <div className="text-xs text-text-muted">Dept Score</div>
                <div className="text-sm font-bold">{department.reviewCount} reviews</div>
              </div>
            </div>
            <Button size="default">Review Dept</Button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* Overview Section */}
          <section className="bg-surface border border-border rounded-[24px] p-6 shadow-sm">
            <h3 className="font-serif text-xl font-medium mb-6 flex items-center gap-2">
              <Info className="w-5 h-5 text-primary" />
              Department Overview
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {[
                { label: 'Curriculum', val: department.overview.curriculum },
                { label: 'Labs & Facilities', val: department.overview.labs },
                { label: 'Teaching Quality', val: department.overview.teaching },
              ].map((item) => (
                <div key={item.label} className="flex flex-col items-center p-4 bg-surface-muted rounded-2xl">
                  <span className="text-xs text-text-muted mb-2">{item.label}</span>
                  <span className="text-2xl font-bold text-primary">{item.val}%</span>
                </div>
              ))}
            </div>
          </section>

          {/* Courses & Instructors List */}
          <section className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex p-1 bg-surface-muted rounded-full w-fit">
                <button
                  onClick={() => setViewMode('courses')}
                  className={`px-6 py-2 rounded-full text-sm font-medium transition-all ${
                    viewMode === 'courses' ? 'bg-surface shadow-sm text-primary' : 'text-text-muted hover:text-text'
                  }`}
                >
                  Courses
                </button>
                <button
                  onClick={() => setViewMode('instructors')}
                  className={`px-6 py-2 rounded-full text-sm font-medium transition-all ${
                    viewMode === 'instructors' ? 'bg-surface shadow-sm text-primary' : 'text-text-muted hover:text-text'
                  }`}
                >
                  Instructors
                </button>
              </div>
              <div className="w-full sm:w-64">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                  <input
                    type="text"
                    placeholder={`Search ${viewMode}...`}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full h-10 pl-10 pr-4 rounded-full border border-border bg-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {filteredItems.map((item: any) => (
                <div key={item.id} className="bg-surface border border-border rounded-[20px] p-5 flex items-center justify-between hover:border-primary transition-all group">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-primary-soft text-primary flex items-center justify-center">
                      {viewMode === 'courses' ? <BookOpen className="w-6 h-6" /> : <Users className="w-6 h-6" />}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-medium text-text group-hover:text-primary transition-colors">
                          {viewMode === 'courses' ? `${item.code}: ${item.title}` : item.name}
                        </h4>
                        <div className="flex items-center gap-1 text-xs font-bold text-accent">
                          <Star className="w-3 h-3 fill-accent" />
                          {item.rating}
                        </div>
                      </div>
                      <p className="text-xs text-text-muted mt-0.5">
                        {viewMode === 'courses' 
                          ? `${item.reviews} reviews · Difficulty: ${item.difficulty}`
                          : `${item.title} · ${item.reviews} reviews · Courses: ${item.courses.join(', ')}`
                        }
                      </p>
                    </div>
                  </div>
                  <Button variant="secondary" size="compact">View Details</Button>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Sidebar: Recent Dept Reviews */}
        <div className="space-y-6">
          <div className="bg-surface border border-border rounded-[24px] p-6 shadow-sm">
            <h3 className="font-serif text-lg font-medium mb-4">Verified Dept Reviews</h3>
            <div className="space-y-4">
              {department.recentReviews.map(rev => (
                <ReviewCard key={rev.id} {...rev} className="border-none p-0 shadow-none" />
              ))}
              <Button variant="ghost" size="compact" className="w-full justify-start text-xs">
                View all department reviews →
              </Button>
            </div>
          </div>

          <div className="bg-surface border border-border rounded-[24px] p-6 shadow-sm">
            <h3 className="font-serif text-lg font-medium mb-4">Quick Stats</h3>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <Award className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-[10px] text-text-muted uppercase tracking-wider font-bold">Market Reputation</div>
                  <div className="text-sm font-medium">Top Tier</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-[10px] text-text-muted uppercase tracking-wider font-bold">Avg. Workload</div>
                  <div className="text-sm font-medium">High (35+ hrs/wk)</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
