'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Star } from 'lucide-react';
import Button from '@/components/ui/Button';
import TextInput from '@/components/ui/TextInput';
import { apiRequest } from '@/components/api-client';
import { shrinkImage } from '@/components/shrink-image';
import { cn } from '@/lib/utils';

const WORDS = ['', 'Poor', 'Not great', 'Okay', 'Good', 'Great'];
const MIN_LENGTH = 50;
const YEARS_BACK = 20;

const CRITERIA = [
  ['teaching', 'Teaching'],
  ['curriculum', 'Curriculum'],
  ['facilities', 'Labs and facilities'],
  ['affordability', 'Affordability'],
] as const;

/** Tapping one starts a line in the review, for people who don't know where to begin. */
const PROMPTS = ['Teachers', 'Labs', 'Hostel', 'Fees', 'Campus life', 'Transport', 'Jobs after'];

type Props = {
  universityId: string;
  /** Shown to a friend in the message after submitting. */
  inviteHref: string;
  departments: { id: string; name: string; courses: { id: string; plan: string | null; label: string }[] }[];
  programs: string[];
  initialDepartment: string;
  initialCourse: string;
  /** From their last review here, so they need not type them again. */
  initialProgram: string;
  initialYear: string;
  /** Says which departments this student may review. */
  departmentNote: string;
  /** The student card is still waiting to be checked. */
  waiting: boolean;
};

function Stars({ label, value, onChange, large }: { label: string; value: number; onChange: (stars: number) => void; large?: boolean }) {
  return (
    <div className="flex" role="group" aria-label={label}>
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          aria-label={`${label}: ${star} of 5, ${WORDS[star]}`}
          aria-pressed={value === star}
          onClick={() => onChange(star)}
          className={cn('grid place-items-center rounded-full hover:bg-surface-muted', large ? 'h-14 w-14' : 'h-11 w-11')}
        >
          <Star className={cn(large ? 'h-10 w-10' : 'h-7 w-7', star <= value ? 'fill-star text-star' : 'text-text-muted')} aria-hidden />
        </button>
      ))}
    </div>
  );
}

export default function ReviewForm({ universityId, inviteHref, departments, programs, initialDepartment, initialCourse, initialProgram, initialYear, departmentNote, waiting }: Props) {
  const draftKey = `univox-draft-${universityId}`;
  const [data, setData] = useState({
    departmentId: initialDepartment,
    courseId: initialCourse,
    program: initialProgram,
    enrollmentYear: initialYear,
    ratings: {} as Record<string, number>,
    comment: '',
    isAnonymous: true,
  });
  const [evidence, setEvidence] = useState<File | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<{ live: boolean; note: string } | null>(null);
  const [loaded, setLoaded] = useState(false);
  const stars = useRef<HTMLDivElement>(null);
  const comment = useRef<HTMLTextAreaElement>(null);
  const thisYear = new Date().getFullYear();

  // Keep a draft so a dropped connection loses nothing.
  useEffect(() => {
    try {
      const draft = JSON.parse(localStorage.getItem(draftKey) ?? 'null');
      if (draft) {
        setData((d) => ({
          ...d,
          ...draft,
          program: draft.program || d.program,
          enrollmentYear: draft.enrollmentYear || d.enrollmentYear,
          departmentId: initialDepartment || draft.departmentId,
          courseId: initialCourse || draft.courseId,
        }));
      }
    } catch {
      // A broken draft is ignored.
    }
    setLoaded(true);
  }, [draftKey, initialDepartment, initialCourse]);

  useEffect(() => {
    if (loaded && !done) localStorage.setItem(draftKey, JSON.stringify(data));
  }, [data, loaded, done, draftKey]);

  // A link or an old draft may name a department they cannot write about.
  const own = departments.find((d) => d.id === data.departmentId);
  const courses = own?.courses ?? [];
  const chosen = courses.find((c) => c.id === data.courseId || (data.courseId && c.plan === data.courseId));
  const missing = MIN_LENGTH - data.comment.trim().length;
  const rate = (key: string) => (value: number) => {
    if (key === 'overall') setError('');
    setData((d) => ({ ...d, ratings: { ...d.ratings, [key]: value } }));
  };

  const prompt = (word: string) => {
    setData((d) => ({ ...d, comment: `${d.comment}${d.comment && !d.comment.endsWith('\n') ? '\n' : ''}${word}: ` }));
    comment.current?.focus();
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!data.ratings.overall) {
      setError('Tap the stars to give an overall rating.');
      stars.current?.scrollIntoView({ block: 'center' });
      return;
    }
    if (missing > 0) {
      setError(`Your review needs ${missing} more ${missing === 1 ? 'character' : 'characters'}.`);
      comment.current?.focus();
      return;
    }
    setBusy(true);
    setError('');
    try {
      const { reviewId, status, reasons } = await apiRequest('/api/reviews', 'POST', {
        universityId,
        departmentId: own?.id,
        courseId: chosen?.id,
        program: data.program,
        enrollmentYear: Number(data.enrollmentYear),
        ratings: data.ratings,
        comment: data.comment,
        isAnonymous: data.isAnonymous,
      });
      localStorage.removeItem(draftKey);
      const held = reasons.length ? `It's held for a check: ${reasons.join('; ').toLowerCase()}.` : '';
      let note =
        status === 'PUBLISHED'
          ? 'Your review is on univox now.'
          : waiting
            ? `${held} It shows on the site once we've checked your card.`.trim()
            : `${held} You can change it from your dashboard.`.trim();
      if (evidence) {
        const form = new FormData();
        form.set('file', await shrinkImage(evidence));
        await apiRequest(`/api/reviews/${reviewId}/evidence`, 'POST', form).catch((err: Error) => {
          note += ` The photo was not added: ${err.message}. You can add it from your dashboard.`;
        });
      }
      setDone({ live: status === 'PUBLISHED', note });
      window.scrollTo({ top: 0 });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <div className="flex flex-col items-center gap-4 py-4 text-center" role="status">
        <span className="grid h-16 w-16 place-items-center rounded-full bg-accent text-on-accent"><Check className="h-8 w-8" strokeWidth={3} aria-hidden /></span>
        <h2 className="font-display text-2xl font-extrabold">{done.live ? 'Thanks, it\u2019s live' : 'Thanks, it\u2019s sent'}</h2>
        <p className="text-text-muted">{done.note}</p>
        <div className="flex w-full flex-col gap-2">
          <a href={inviteHref} target="_blank" rel="noreferrer" className="inline-flex min-h-12 items-center justify-center rounded-full bg-primary px-6 font-bold text-on-primary">Invite classmates on WhatsApp</a>
          <Button href="/dashboard" variant="secondary" className="h-12">See my reviews</Button>
        </div>
      </div>
    );
  }

  const select = 'field mt-1';

  return (
    <form onSubmit={submit} className="space-y-6">
      {waiting && (
        <p role="status" className="rounded-2xl bg-primary-soft px-4 py-3 text-sm">
          <strong>We have your card.</strong> You can write now. Your review shows once we&apos;ve checked the card.
        </p>
      )}
      {chosen && (
        <p className="rounded-2xl bg-primary-soft px-4 py-3 text-sm">
          Reviewing the course <strong>{chosen.label}</strong>. You can change it under “Add more detail”.
        </p>
      )}
      <div ref={stars}>
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="font-display text-xl font-extrabold">How is it overall?</h2>
          <span className="font-bold text-primary" aria-hidden>{WORDS[data.ratings.overall ?? 0]}</span>
        </div>
        <div className="-ml-2 mt-1">
          <Stars label="Overall" large value={data.ratings.overall ?? 0} onChange={rate('overall')} />
        </div>
        {/* Beside the stars, because the page scrolls here and the foot of the form is out of sight. */}
        {error && !data.ratings.overall && <p role="alert" className="text-sm font-semibold text-danger">{error}</p>}
      </div>

      <div className="space-y-2">
        <label htmlFor="comment" className="block font-display text-xl font-extrabold">What should a new student know?</label>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Topics to write about">
          {PROMPTS.map((word) => (
            <button key={word} type="button" onClick={() => prompt(word)} className="min-h-11 rounded-full bg-surface-muted px-3.5 text-sm font-semibold hover:bg-primary-soft">{word}</button>
          ))}
        </div>
        <textarea id="comment" ref={comment} maxLength={5000} value={data.comment} onChange={(e) => setData({ ...data, comment: e.target.value })} placeholder="The good and the bad, in English, Urdu or Roman Urdu. No names, please." aria-describedby="comment-length" className="field h-40 py-3" />
        <p id="comment-length" className={cn('text-xs', missing > 0 ? 'text-text-muted' : 'font-bold text-primary')}>
          {missing > 0 ? `${missing} more characters to go` : 'Long enough. Add more if you like.'}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <TextInput label="Your program" placeholder="e.g. BS Computer Science" list="programs" required minLength={2} maxLength={120} value={data.program} onChange={(e) => setData({ ...data, program: e.target.value })} />
          <datalist id="programs">{programs.map((p) => <option key={p} value={p} />)}</datalist>
        </div>
        <label className="block text-sm font-medium">
          Year you started
          <select required value={data.enrollmentYear} onChange={(e) => setData({ ...data, enrollmentYear: e.target.value })} className="field mt-1.5">
            <option value="">Choose a year</option>
            {Array.from({ length: YEARS_BACK }, (_, i) => String(thisYear - i)).map((year) => <option key={year} value={year}>{year}</option>)}
          </select>
        </label>
      </div>

      <details className="group rounded-2xl border border-border" open={Boolean(initialDepartment || initialCourse) || undefined}>
        <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-2 px-4 font-bold">
          <span>Add more detail <span className="font-normal text-text-muted">(optional)</span></span>
          <ChevronDown className="h-5 w-5 transition-transform group-open:rotate-180" aria-hidden />
        </summary>
        <div className="space-y-5 border-t border-border p-4">
          {CRITERIA.map(([key, label]) => (
            <div key={key} className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
              <span className="text-sm font-bold" aria-hidden>{label}</span>
              <span className="-ml-2"><Stars label={label} value={data.ratings[key] ?? 0} onChange={rate(key)} /></span>
            </div>
          ))}
          {departmentNote && <p className="text-sm text-text-muted">{departmentNote}</p>}
          {departments.length > 0 && (
            <label className="block text-sm font-medium">
              Department
              <select value={own?.id ?? ''} onChange={(e) => setData({ ...data, departmentId: e.target.value, courseId: '' })} className={select}>
                <option value="">The university as a whole</option>
                {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </label>
          )}
          {courses.length > 0 && (
            <label className="block text-sm font-medium">
              Course
              <select value={chosen?.id ?? ''} onChange={(e) => setData({ ...data, courseId: e.target.value })} className={select}>
                <option value="">No particular course</option>
                {courses.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
              </select>
            </label>
          )}
          <label className="block text-sm font-medium">
            A photo that backs it up (JPEG or PNG). Only the univox admin sees it.
            <input type="file" accept="image/jpeg,image/png" onChange={(e) => setEvidence(e.target.files?.[0] ?? null)} className="mt-1 block w-full text-sm file:mr-3 file:min-h-11 file:rounded-full file:border-0 file:bg-primary-soft file:px-4 file:font-bold file:text-primary" />
          </label>
        </div>
      </details>

      <label className="flex min-h-11 items-start gap-3 text-sm">
        <input type="checkbox" checked={data.isAnonymous} onChange={(e) => setData({ ...data, isAnonymous: e.target.checked })} className="mt-0.5 h-5 w-5 shrink-0 accent-primary" />
        <span><strong>Hide my name.</strong> Others see “Student” and a code instead.</span>
      </label>
      {error && Boolean(data.ratings.overall) && <p role="alert" className="text-sm font-semibold text-danger">{error}</p>}
      <Button type="submit" variant="accent" size="large" className="w-full" disabled={busy}>{busy ? 'Sending...' : 'Send review'}</Button>
    </form>
  );
}
