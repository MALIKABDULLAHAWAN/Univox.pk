'use client';

import { useState } from 'react';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import ReviewCard from '@/components/ReviewCard';
import { ShieldCheck, AlertCircle, Users, Trash2, Loader2, Clock, Paperclip } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function ModerationQueuePage() {
  const [pendingReviews, setPendingReviews] = useState([
    {
      id: '1',
      university: 'COMSATS',
      program: 'BS Electrical Engineering',
      user: {
        initials: 'MS',
        name: 'MysteryStudent',
        image: null,
      },
      comment: 'Faculty availability is poor. 3 out of 5 courses had no office hours. No TA support.',
      rating: 2.0,
      createdAt: new Date('2026-10-20T14:30:00Z'),
      flags: [{ reason: 'FALSE_INFO' }],
      evidence: [
        { fileUrl: '/uploads/evidence/1.jpg', mimeType: 'image/jpeg' },
      ],
    },
    {
      id: '2',
      university: 'FAST',
      program: 'BS Software Engineering',
      user: {
        initials: 'AL',
        name: 'CodeNinja',
        image: null,
      },
      comment: 'Professor is unprofessional and uses inappropriate language in class. He makes derogatory comments about students backgrounds.',
      rating: 1.5,
      createdAt: new Date('2026-10-19T09:15:00Z'),
      flags: [{ reason: 'ABUSE' }, { reason: 'PERSONAL_ATTACK' }],
      evidence: [],
    },
  ]);

  const [loading, setLoading] = useState(false);

  const handleApprove = async (id: string) => {
    setLoading(true);
    try {
      // Simulate API call
      await new Promise(res => setTimeout(res, 1000));
      setPendingReviews(pendingReviews.filter(r => r.id !== id));
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async (id: string, reason: string) => {
    setLoading(true);
    try {
      // Simulate API call
      await new Promise(res => setTimeout(res, 1000));
      setPendingReviews(pendingReviews.filter(r => r.id !== id));
    } finally {
      setLoading(false);
    }
  };

  const handleRequestEvidence = async (id: string) => {
    setLoading(true);
    try {
      // Simulate API call
      await new Promise(res => setTimeout(res, 1000));
      // Would update review status to EVIDENCE_REQUESTED
      setPendingReviews(pendingReviews.filter(r => r.id !== id));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-serif font-bold">Moderation Queue</h1>
        <p className="text-text-muted max-w-2xl">
          Reviews awaiting moderation decision. All actions are logged and auditable.
        </p>
      </div>

      <div className="flex gap-4 mb-6">
        <div className="bg-surface border border-border rounded-[24px] p-4 flex items-center gap-2">
          <AlertCircle className="w-6 h-6 text-red-600" />
          <span className="font-medium text-text">{pendingReviews.length} pending reviews</span>
        </div>
        <div className="bg-surface border border-border rounded-[24px] p-4 flex items-center gap-2">
          <Clock className="w-6 h-6 text-amber-600" />
          <span className="font-medium text-text">Avg response time: 2.3 hrs</span>
        </div>
      </div>

      <div className="space-y-6">
        {pendingReviews.map(review => (
          <div key={review.id} className="bg-surface border border-border rounded-[24px] p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary-soft text-primary font-bold flex items-center justify-center text-sm">
                  {review.user.initials}
                </div>
                <div>
                  <p className="text-sm font-medium text-text">{review.user.name}</p>
                  <Badge type="verified" className="text-xs scale-90" />
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full border-4 border-accent flex items-center justify-center font-bold text-lg">
                  {review.rating}
                </div>
                <div className="flex items-center gap-2 text-xs text-text-muted">
                  <ShieldCheck className="w-3 h-3" />
                  {review.flags.length} flags
                </div>
              </div>
            </div>

            <p className="text-sm leading-relaxed text-text">{review.comment}</p>

            {review.evidence.length > 0 && (
              <div className="mt-3 flex gap-2 flex-wrap">
                {review.evidence.map((ev, i) => (
                  <a 
                    key={i} 
                    href={ev.fileUrl} 
                    target="_blank" 
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-1 text-xs text-primary border border-primary rounded-full hover:bg-primary-soft transition-colors"
                  >
                    <Paperclip className="w-3 h-3" />
                    Evidence {i + 1}
                  </a>
                ))}
              </div>
            )}

            <div className="flex items-center gap-4 pt-3 border-t border-border">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1 hover:text-text transition-colors">
                  <Users className="w-3 h-3" />
                  <span>{review.flags.length} confirmations</span>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <Button 
                  variant="secondary" 
                  size="compact" 
                  onClick={() => handleApprove(review.id)}
                  disabled={loading}
                  className="px-4"
                >
                  {loading ? 'Approving...' : 'Approve'}
                </Button>
                
                <Button 
                  variant="secondary" 
                  size="compact" 
                  onClick={() => handleRequestEvidence(review.id)}
                  disabled={loading}
                  className="px-4"
                >
                  {loading ? 'Requesting...' : 'Request Evidence'}
                </Button>
                
                <Button 
                  variant="secondary" 
                  size="compact" 
                  onClick={() => handleReject(review.id, 'abuse')}
                  disabled={loading}
                  className="px-4 text-red-600 hover:bg-red-50"
                >
                  Reject
                </Button>
              </div>
            </div>
          </div>
        ))}

        {pendingReviews.length === 0 && (
          <div className="text-center py-20 text-text-muted">
            <Loader2 className="w-12 h-12 text-primary mb-4" />
            <h3 className="text-xl font-serif font-bold">Queue is empty</h3>
            <p className="text-sm mt-2">All reviews have been processed</p>
          </div>
        )}
      </div>
    </div>
  );
}
