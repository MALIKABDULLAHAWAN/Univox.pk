'use client';

import { useState } from 'react';
import ScoreRing from '@/components/ui/ScoreRing';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import ReviewCard from '@/components/ReviewCard';
import Link from 'next/link';
import { ArrowLeft, BookOpen, Star, Sparkles, Users, Award, Calendar } from 'lucide-react';

export default function CourseDetailPage({
  params,
}: {
  params: { id: string; deptId: string; courseId: string };
}) {
  const [selectedTerm, setSelectedTerm] = useState<string>('ALL');

  const course = {
    code: 'CS-201',
    title: 'Data Structures & Algorithms',
    department: 'School of Electrical Engineering & Computer Science (SEECS)',
    university: 'NUST',
    overallScore: 4.8,
    reviewCount: 38,
    workload: '14 hrs/week',
    difficulty: 'Challenging (4.4/5)',
    criteria: [
      { label: 'Course Content & Rigor', score: 96 },
      { label: 'Practical Usefulness & Tech Prep', score: 98 },
      { label: 'Grading Fairness & Transparency', score: 88 },
      { label: 'Teaching Quality', score: 94 },
      { label: 'Workload Feasibility', score: 78 },
    ],
    termsTaught: [
      { term: 'Fall 2025', instructor: 'Dr. Arshad Ali', count: 18 },
      { term: 'Spring 2025', instructor: 'Dr. Rafia Mumtaz', count: 12 },
      { term: 'Fall 2024', instructor: 'Dr. Arshad Ali', count: 8 },
    ],
    aiSummary:
      'Students consistently highlight this course as the foundational cornerstone for FAANG and local tech recruitment interviews. While problem sets (AVL trees, dynamic programming) are heavy, teaching assistants and lab support are highly praised.',
    reviews: [
      {
        id: 'c1',
        pseudonym: 'BinaryTreeLover',
        initials: 'BT',
        rating: 5.0,
        text: 'The best course in the entire SEECS curriculum. Dr. Arshad Ali explains graph algorithms with unmatched clarity. Be sure to start lab assignments the day they are assigned.',
        upvotes: 26,
        isVerified: true,
        hasEvidence: true,
        isConfirmed: true,
      },
      {
        id: 'c2',
        pseudonym: 'RecursionPro',
        initials: 'RP',
        rating: 4.6,
        text: 'Challenging exams with heavy focus on amortized analysis and Big-O trade-offs. If you understand the programming assignments yourself without copying, you are set for internships.',
        upvotes: 19,
        isVerified: true,
        hasEvidence: false,
        isConfirmed: true,
      },
    ],
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 lg:px-8 py-8">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-2 text-xs text-text-muted mb-6">
        <Link href="/universities" className="hover:text-primary">Universities</Link>
        <span>/</span>
        <Link href={`/universities/${params.id}`} className="hover:text-primary">{course.university}</Link>
        <span>/</span>
        <Link href={`/universities/${params.id}/departments/${params.deptId}`} className="hover:text-primary">SEECS</Link>
        <span>/</span>
        <span className="text-text font-medium">{course.code}</span>
      </nav>

      {/* Header */}
      <div className="bg-surface border border-border rounded-[28px] p-6 lg:p-8 mb-8 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-primary-soft text-primary">
                {course.code}
              </span>
              <span className="text-xs text-text-muted">{course.department}</span>
            </div>
            <h1 className="text-2xl lg:text-3xl font-serif font-bold text-text">{course.title}</h1>
            <p className="text-xs text-text-muted">
              Average workload: <strong className="text-text">{course.workload}</strong> · Difficulty: <strong className="text-text">{course.difficulty}</strong>
            </p>
          </div>

          <div className="flex items-center gap-6">
            <div className="flex items-center gap-3">
              <div className="w-16 h-16 rounded-full border-4 border-accent flex items-center justify-center font-bold text-xl text-text">
                {course.overallScore}
              </div>
              <div>
                <div className="text-xs text-text-muted">Course Rating</div>
                <div className="text-sm font-bold">{course.reviewCount} verified reviews</div>
              </div>
            </div>
            <Button href="/review/new" variant="primary">
              Rate This Course
            </Button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* AI Synthesis Summary */}
          <div className="bg-gradient-to-r from-primary-soft/40 to-surface border border-primary/20 rounded-[24px] p-6 space-y-2">
            <div className="flex items-center gap-2 text-primary font-bold text-sm">
              <Sparkles className="w-4 h-4 text-accent" />
              AI Review Synthesis ({course.reviewCount} verified contributions)
            </div>
            <p className="text-sm leading-relaxed text-text italic">
              "{course.aiSummary}"
            </p>
          </div>

          {/* Criteria Breakdown */}
          <div className="bg-surface border border-border rounded-[24px] p-6 shadow-sm space-y-4">
            <h3 className="font-serif text-xl font-bold">Criteria Breakdown</h3>
            <div className="space-y-4">
              {course.criteria.map((item) => (
                <div key={item.label} className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium text-text">{item.label}</span>
                    <span className="font-bold text-primary">{item.score}%</span>
                  </div>
                  <div className="w-full h-2.5 bg-surface-muted rounded-full overflow-hidden">
                    <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${item.score}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Verified Student Reviews */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-xl font-bold">Verified Student Reviews</h3>
              <div className="flex gap-2">
                <button
                  onClick={() => setSelectedTerm('ALL')}
                  className={`text-xs px-3 py-1 rounded-full font-medium transition-colors ${
                    selectedTerm === 'ALL' ? 'bg-primary text-white' : 'bg-surface-muted text-text-muted'
                  }`}
                >
                  All Terms
                </button>
                <button
                  onClick={() => setSelectedTerm('Fall 2025')}
                  className={`text-xs px-3 py-1 rounded-full font-medium transition-colors ${
                    selectedTerm === 'Fall 2025' ? 'bg-primary text-white' : 'bg-surface-muted text-text-muted'
                  }`}
                >
                  Fall 2025
                </button>
              </div>
            </div>

            <div className="space-y-4">
              {course.reviews.map((rev) => (
                <ReviewCard key={rev.id} {...rev} />
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar: Instructors who taught this course */}
        <div className="space-y-6">
          <div className="bg-surface border border-border rounded-[24px] p-6 shadow-sm space-y-4">
            <h3 className="font-serif text-lg font-bold flex items-center gap-2">
              <Calendar className="w-4 h-4 text-primary" />
              Offerings by Term
            </h3>
            <div className="divide-y divide-border">
              {course.termsTaught.map((offering, idx) => (
                <div key={idx} className="py-3 flex items-center justify-between">
                  <div>
                    <div className="text-sm font-semibold text-text">{offering.instructor}</div>
                    <div className="text-xs text-text-muted">{offering.term}</div>
                  </div>
                  <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-surface-muted text-text-muted">
                    {offering.count} reviews
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

