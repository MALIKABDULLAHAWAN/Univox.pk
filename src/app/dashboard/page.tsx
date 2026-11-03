'use client';

import { useState } from 'react';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import ScoreRing from '@/components/ui/ScoreRing';
import { Users, ShieldCheck, Award, AlertCircle, Bell, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import Link from 'next/link';

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState<'reviews' | 'saved' | 'notifications'>( 'reviews' );
  const [sortBy, setSortBy] = useState<'newest' | 'status'>('newest');

  const mockReviews = [
    {
      id: '1',
      university: 'NUST',
      program: 'BS Computer Science',
      status: 'confirmed',
      credibility: 'Gold',
      date: 'Oct 2026',
      initials: 'CK',
      pseudonym: 'CyberKnight',
      rating: 4.8,
      comment: 'SEECS labs and faculty are world-class. The curriculum is rigorous, and internships are well supported by the career office.',
      hasEvidence: true,
      isVerified: true,
      upvotes: 24,
      downvotes: 1,
    },
    {
      id: '2',
      university: 'FAST',
      program: 'BS Software Engineering',
      status: 'pending',
      credibility: 'Bronze',
      date: 'Oct 2026',
      initials: 'AL',
      pseudonym: 'CodeNinja',
      rating: 4.5,
      comment: 'Great campus life. Hostel facilities are decent, though dining options can get crowded during peak hours.',
      hasEvidence: false,
      isVerified: true,
      upvotes: 15,
      downvotes: 2,
    },
    {
      id: '3',
      university: 'COMSATS',
      program: 'BS Electrical Engineering',
      status: 'flagged',
      credibility: 'None',
      date: 'Sep 2026',
      initials: 'MS',
      pseudonym: 'MysteryStudent',
      rating: 2.0,
      comment: 'Faculty availability is poor. 3 out of 5 courses had no office hours. No TA support.',
      hasEvidence: true,
      isVerified: true,
      upvotes: 8,
      downvotes: 5,
    },
  ];

  const mockSaved = [
    {
      id: '1',
      name: 'LUMS',
      city: 'Lahore',
      tier: 'Premium',
      score: 94,
      reviewCount: 150,
      feeRange: 'PKR 1,200,000 / year',
    },
    {
      id: '2',
      name: 'NUST',
      city: 'Islamabad',
      tier: 'Mid-range',
      score: 92,
      reviewCount: 128,
      feeRange: 'PKR 420,000 / year',
    },
  ];

  const mockNotifications = [
    {
      id: '1',
      message: 'Your review for NUST CS has been confirmed by 3 peers',
      time: '2 hours ago',
      type: 'success',
    },
    {
      id: '2',
      message: 'New reviews available for COMSATS Electrical Engineering',
      time: '1 day ago',
      type: 'info',
    },
  ];

  return (
    <div className="max-w-[1280px] mx-auto px-4 lg:px-8 py-8">
      <div className="mb-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <h1 className="text-3xl font-serif font-bold">Dashboard</h1>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 p-3 bg-surface-muted rounded-xl">
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
              <p className="text-sm font-medium text-text">Credibility: <span className="text-primary">Gold</span></p>
            </div>
            <div className="flex items-center gap-2 p-3 bg-surface-muted rounded-xl">
              <Award className="w-5 h-5 text-amber-600" />
              <p className="text-sm font-medium text-text">Verified Reviews: <span className="text-primary">12</span></p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-surface border border-border rounded-[24px] p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-serif font-medium">My Reviews</h2>
            <Button size="compact" variant="secondary" href="/review/new">
              Write New Review
            </Button>
          </div>

          <div className="space-y-4">
            {mockReviews.map(rev => (
              <div key={rev.id} className="bg-surface border border-border rounded-[24px] p-5 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary-soft text-primary flex items-center justify-center font-bold text-xs">
                      {rev.initials}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-text">{rev.pseudonym}</p>
                      <Badge type="verified" className="text-xs scale-90" />
                    </div>
                  </div>
                  <div className="text-xs font-medium text-text">{rev.status === 'confirmed' ? 'Community Confirmed' : rev.status === 'pending' ? 'Pending' : 'Flagged'}</div>
                </div>

                <div className="flex items-center gap-4 mb-2">
                  <div className="w-10 h-10 rounded-full border-4 border-accent flex items-center justify-center font-bold text-lg">
                    {rev.rating}
                  </div>
                  <div>
                    <div className="text-sm font-medium text-text">{rev.university}</div>
                    <p className="text-xs text-text-muted">{rev.program} • {rev.date}</p>
                  </div>
                </div>

                <p className="text-sm leading-relaxed text-text">{rev.comment}</p>

                <div className="flex items-center gap-4 py-2 border-t border-border">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1 hover:text-text transition-colors">
                      <Users className="w-3 h-3" />
                      <span>{rev.upvotes}</span>
                    </div>
                    <div className="flex items-center gap-1 hover:text-text transition-colors">
                      <Trash2 className="w-3 h-3" />
                      <span>{rev.downvotes}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 hover:text-red-600 transition-colors">
                    <AlertCircle className="w-3 h-3" />
                    <span>Flag</span>
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <p className="text-xs text-text-muted">{rev.status}</p>
                  <Badge type={rev.credibility.toLowerCase() === 'gold' ? 'confirmed' : rev.credibility.toLowerCase() === 'bronze' ? 'evidence' : 'verified'} className="text-xs scale-90" />
                </div>
              </div>
            ))}

            {mockReviews.length === 0 && (
              <div className="text-center py-12 text-text-muted">
                <p>You haven't written any reviews yet.</p>
                <Button size="compact" variant="secondary" href="/review/new">Write Your First Review</Button>
              </div>
            )}
          </div>
        </div>

        <div className="bg-surface border border-border rounded-[24px] p-6 shadow-sm space-y-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-serif font-medium">Saved Universities</h2>
            <div className="flex items-center gap-2">
              <Badge className="bg-primary-soft text-primary rounded-full px-3 py-1 text-xs">
                {mockSaved.length} Saved
              </Badge>
            </div>
          </div>

          <div className="space-y-4">
            {mockSaved.map(uni => (
              <div key={uni.id} className="bg-surface border border-border rounded-[20px] p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <ScoreRing score={uni.score} reviewCount={uni.reviewCount} size="md" />
                  <div>
                    <h3 className="font-medium text-text">{uni.name}</h3>
                    <p className="text-xs text-text-muted">{uni.city} • {uni.feeRange}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className={uni.tier === 'Budget-friendly' ? 'bg-emerald-100 text-emerald-800' : uni.tier === 'Mid-range' ? 'bg-amber-100 text-amber-800' : 'bg-violet-100 text-violet-800'}>{uni.tier}</Badge>
                  <Button variant="ghost" size="compact" className="text-xs">
                    Remove
                  </Button>
                </div>
              </div>
            ))}

            {mockSaved.length === 0 && (
              <div className="text-center py-12 text-text-muted">
                <p>No saved universities yet.</p>
                <Button size="compact" variant="secondary" href="/universities">Browse Universities</Button>
              </div>
            )}
          </div>
        </div>

        <div className="bg-surface border border-border rounded-[24px] p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-serif font-medium">Notifications</h2>
            <Button size="compact" variant="secondary">Mark All as Read</Button>
          </div>

          <div className="space-y-4">
            {mockNotifications.map(notif => (
              <div key={notif.id} className={cn('p-4 rounded-[20px]', notif.type === 'success' ? 'bg-emerald-100/50 border-emerald-200/50' : 'bg-surface-muted border-border')}>
                <div className="flex items-center gap-3">
                  <Bell className="w-4 h-4 text-primary mt-0.5" />
                  <p className="text-sm text-text leading-relaxed">{notif.message}</p>
                </div>
                <p className="text-xs text-text-muted mt-2">{notif.time}</p>
              </div>
            ))}

            {mockNotifications.length === 0 && (
              <div className="text-center py-12 text-text-muted">
                <p>No notifications yet.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
