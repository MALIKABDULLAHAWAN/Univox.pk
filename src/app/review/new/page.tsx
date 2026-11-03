'use client';

import { useState } from 'react';
import Button from '@/components/ui/Button';
import TextInput from '@/components/ui/TextInput';
import Badge from '@/components/ui/Badge';
import { Star, Upload, CheckCircle2, ArrowRight, ArrowLeft, ShieldCheck, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

type Step = 1 | 2 | 3 | 4 | 5;

export default function WriteReviewPage() {
  const [step, setStep] = useState<Step>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    university: '',
    program: '',
    enrollmentYear: '',
    ratings: {
      overall: 0,
      curriculum: 0,
      facilities: 0,
      teaching: 0,
      affordability: 0,
    },
    comment: '',
    anonymous: true,
  });

  const nextStep = () => setStep((s) => (s < 5 ? (s + 1) as Step : s));
  const prevStep = () => setStep((s) => (s > 1 ? (s - 1) as Step : s));

  const handleRating = (key: keyof typeof formData.ratings, val: number) => {
    setFormData({ ...formData, ratings: { ...formData.ratings, [key]: val } });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    // Simulate API call & Hashing
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSuccess(true);
    }, 2000);
  };

  if (isSuccess) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-6">
        <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-8">
          <CheckCircle2 className="w-12 h-12" />
        </div>
        <h1 className="text-3xl font-serif font-bold">Review Submitted!</h1>
        <p className="text-text-muted max-w-md mx-auto">
          Your review has been sent for peer confirmation. It will appear on UniVox PK once verified by other students.
        </p>
        <div className="pt-8 flex flex-col sm:flex-row justify-center gap-4">
          <Button href="/dashboard" className="px-8">Go to Dashboard</Button>
          <Button variant="secondary" href="/universities" className="px-8">Browse Universities</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 md:py-12">
      {/* Progress Bar */}
      <div className="mb-10">
        <div className="flex justify-between text-xs font-bold text-text-muted uppercase tracking-wider mb-2">
          <span>Step {step} of 5</span>
          <span>{Math.round((step / 5) * 100)}% Complete</span>
        </div>
        <div className="h-2 bg-surface-muted rounded-full overflow-hidden">
          <div 
            className="h-full bg-primary transition-all duration-500 ease-out" 
            style={{ width: `${(step / 5) * 100}%` }} 
          />
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-surface border border-border rounded-[32px] p-6 md:p-10 shadow-sm relative overflow-hidden">
        {/* Step 1: Identification */}
        {step === 1 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
            <div className="space-y-2">
              <h2 className="text-2xl font-serif font-bold">Which university do you attend?</h2>
              <p className="text-sm text-text-muted">We only accept reviews from verified students.</p>
            </div>
            <TextInput 
              label="University Name" 
              placeholder="e.g. NUST, GIKI, IBA..." 
              value={formData.university}
              onChange={(e) => setFormData({...formData, university: e.target.value})}
              required
            />
            <TextInput 
              label="Department / Program" 
              placeholder="e.g. BS Computer Science" 
              value={formData.program}
              onChange={(e) => setFormData({...formData, program: e.target.value})}
              required
            />
            <TextInput 
              label="Start Year" 
              placeholder="e.g. 2022" 
              value={formData.enrollmentYear}
              onChange={(e) => setFormData({...formData, enrollmentYear: e.target.value})}
              required
            />
          </div>
        )}

        {/* Step 2: Verification */}
        {step === 2 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
            <div className="space-y-2">
              <h2 className="text-2xl font-serif font-bold">Verify your affiliation</h2>
              <p className="text-sm text-text-muted">Choose one method to verify your enrollment.</p>
            </div>
            
            <div className="grid grid-cols-1 gap-4">
              <button type="button" className="p-4 border border-primary bg-primary-soft/30 rounded-2xl text-left flex items-start gap-4">
                <ShieldCheck className="w-6 h-6 text-primary mt-1" />
                <div>
                  <div className="font-bold text-text">University Email</div>
                  <p className="text-xs text-text-muted">Instantly verify via @edu.pk email</p>
                </div>
              </button>
              <button type="button" className="p-4 border border-border hover:border-primary rounded-2xl text-left flex items-start gap-4 transition-colors">
                <Upload className="w-6 h-6 text-text-muted mt-1" />
                <div>
                  <div className="font-bold text-text">Upload ID Card / Fee Voucher</div>
                  <p className="text-xs text-text-muted">Checked manually by our moderators</p>
                </div>
              </button>
            </div>

            <div className="p-4 bg-amber-50 dark:bg-amber-950/30 rounded-xl flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <p className="text-xs text-amber-800 dark:text-amber-300 leading-relaxed">
                Your identity is never shown. We use this only to ensure you are a real student.
              </p>
            </div>
          </div>
        )}

        {/* Step 3: Ratings */}
        {step === 3 && (
          <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
            <div className="space-y-2">
              <h2 className="text-2xl font-serif font-bold">Rate your experience</h2>
              <p className="text-sm text-text-muted">Be honest. Your feedback helps others choose.</p>
            </div>
            
            <div className="space-y-6">
              {[
                { key: 'overall', label: 'Overall Experience' },
                { key: 'curriculum', label: 'Curriculum & Academics' },
                { key: 'facilities', label: 'Campus & Facilities' },
                { key: 'teaching', label: 'Teaching Quality' },
                { key: 'affordability', label: 'Affordability & Fees' },
              ].map((item) => (
                <div key={item.key} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <span className="text-sm font-medium">{item.label}</span>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => handleRating(item.key as any, star)}
                        className="p-1 transition-transform active:scale-90"
                      >
                        <Star 
                          className={cn(
                            "w-6 h-6 transition-colors",
                            star <= (formData.ratings as any)[item.key] 
                              ? "fill-accent text-accent" 
                              : "text-border"
                          )} 
                        />
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Step 4: Comment */}
        {step === 4 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
            <div className="space-y-2">
              <h2 className="text-2xl font-serif font-bold">Tell us more</h2>
              <p className="text-sm text-text-muted">What should prospective students know? (Minimum 50 characters)</p>
            </div>
            <textarea
              className="w-full h-40 p-4 rounded-2xl border border-border bg-surface text-text focus:outline-none focus:ring-2 focus:ring-primary resize-none"
              placeholder="Share your thoughts about the workload, campus culture, teachers..."
              value={formData.comment}
              onChange={(e) => setFormData({...formData, comment: e.target.value})}
              required
            />
            <div className="flex items-center gap-3">
              <input 
                type="checkbox" 
                id="anon" 
                checked={formData.anonymous}
                onChange={(e) => setFormData({...formData, anonymous: e.target.checked})}
                className="w-5 h-5 rounded accent-primary" 
              />
              <label htmlFor="anon" className="text-sm font-medium cursor-pointer">Post under my pseudonym (recommended)</label>
            </div>
          </div>
        )}

        {/* Step 5: Preview */}
        {step === 5 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
            <div className="space-y-2">
              <h2 className="text-2xl font-serif font-bold">Review Preview</h2>
              <p className="text-sm text-text-muted">How your review will appear to others.</p>
            </div>
            
            <div className="bg-surface-muted rounded-2xl p-6 border border-border pointer-events-none opacity-80">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center font-bold text-xs uppercase">
                    {formData.anonymous ? 'A' : 'ME'}
                  </div>
                  <div>
                    <div className="text-sm font-bold">{formData.anonymous ? 'Anonymous User' : 'You'}</div>
                    <Badge type="verified" className="scale-90 origin-left" />
                  </div>
                </div>
                <div className="flex items-center gap-1 text-accent font-bold">
                  <Star className="w-4 h-4 fill-accent" />
                  {formData.ratings.overall}
                </div>
              </div>
              <p className="text-sm leading-relaxed italic">"{formData.comment || 'No comment provided.'}"</p>
            </div>

            <div className="flex items-start gap-3 p-4 bg-primary-soft text-primary rounded-xl">
              <ShieldCheck className="w-5 h-5 shrink-0 mt-0.5" />
              <p className="text-xs leading-relaxed">
                By submitting, you confirm this review is based on your real experience. It will be timestamped and secured using SHA-256 hashing.
              </p>
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="flex items-center justify-between mt-12 pt-8 border-t border-border">
          <button
            type="button"
            onClick={prevStep}
            className={cn(
              "flex items-center gap-2 text-sm font-bold text-text-muted hover:text-text transition-colors",
              step === 1 && "invisible"
            )}
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>
          
          {step < 5 ? (
            <Button 
              type="button" 
              onClick={nextStep} 
              className="px-8 flex items-center gap-2"
              disabled={step === 1 && !formData.university}
            >
              Continue
              <ArrowRight className="w-4 h-4" />
            </Button>
          ) : (
            <Button 
              type="submit" 
              disabled={isSubmitting}
              className="px-10 bg-accent hover:bg-accent/90 border-none shadow-lg shadow-accent/20"
            >
              {isSubmitting ? 'Submitting...' : 'Submit Review'}
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}
