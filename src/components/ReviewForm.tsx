'use client';

import { useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import Button from '@/components/ui/Button';
import TextInput from '@/components/ui/TextInput';
import { apiRequest } from '@/components/api-client';
import { shrinkImage } from '@/components/shrink-image';
import { cn } from '@/lib/utils';

const CRITERIA = [
  ['overall', 'Overall (required)'],
  ['curriculum', 'Curriculum'],
  ['facilities', 'Labs and facilities'],
  ['teaching', 'Teaching'],
  ['affordability', 'Affordability'],
] as const;

type Props = {
  universityId: string;
  departments: { id: string; name: string; courses: { id: string; code: string; title: string }[] }[];
  programs: string[];
  initialDepartment: string;
  initialCourse: string;
};

export default function ReviewForm({ universityId, departments, programs, initialDepartment, initialCourse }: Props) {
  const draftKey = `univox-draft-${universityId}`;
  const [data, setData] = useState({
    departmentId: initialDepartment,
    courseId: initialCourse,
    program: '',
    enrollmentYear: '',
    ratings: {} as Record<string, number>,
    comment: '',
    isAnonymous: true,
  });
  const [evidence, setEvidence] = useState<File | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState('');
  const [loaded, setLoaded] = useState(false);

  // Keep a draft so a dropped connection loses nothing.
  useEffect(() => {
    try {
      const draft = JSON.parse(localStorage.getItem(draftKey) ?? 'null');
      if (draft) {
        setData((d) => ({
          ...d,
          ...draft,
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

  const courses = departments.find((d) => d.id === data.departmentId)?.courses ?? [];

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!data.ratings.overall) return setError('Choose an overall star rating');
    setBusy(true);
    setError('');
    try {
      const { reviewId } = await apiRequest('/api/reviews', 'POST', {
        universityId,
        departmentId: data.departmentId || undefined,
        courseId: data.courseId || undefined,
        program: data.program,
        enrollmentYear: Number(data.enrollmentYear),
        ratings: data.ratings,
        comment: data.comment,
        isAnonymous: data.isAnonymous,
      });
      localStorage.removeItem(draftKey);
      let note = 'A moderator will read it before it is shown.';
      if (evidence) {
        const form = new FormData();
        form.set('file', await shrinkImage(evidence));
        await apiRequest(`/api/reviews/${reviewId}/evidence`, 'POST', form).catch((err: Error) => {
          note += ` The image was not added: ${err.message}. You can add it from your dashboard.`;
        });
      }
      setDone(note);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <div className="text-center space-y-4" role="status">
        <h2 className="text-2xl font-display font-bold">Review submitted</h2>
        <p className="text-text-muted">{done}</p>
        <Button href="/dashboard">Go to your dashboard</Button>
      </div>
    );
  }

  const select = 'field mt-1';

  return (
    <form onSubmit={submit} className="space-y-6">
      <label className="block text-sm font-medium">
        Department
        <select value={data.departmentId} onChange={(e) => setData({ ...data, departmentId: e.target.value, courseId: '' })} className={select}>
          <option value="">The university as a whole</option>
          {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
        </select>
      </label>
      {courses.length > 0 && (
        <label className="block text-sm font-medium">
          Course
          <select value={data.courseId} onChange={(e) => setData({ ...data, courseId: e.target.value })} className={select}>
            <option value="">No particular course</option>
            {courses.map((c) => <option key={c.id} value={c.id}>{c.code}: {c.title}</option>)}
          </select>
        </label>
      )}
      <TextInput label="Program" placeholder="e.g. BS Computer Science" list="programs" required value={data.program} onChange={(e) => setData({ ...data, program: e.target.value })} />
      <datalist id="programs">{programs.map((p) => <option key={p} value={p} />)}</datalist>
      <TextInput label="Year you started" inputMode="numeric" required pattern="\d{4}" value={data.enrollmentYear} onChange={(e) => setData({ ...data, enrollmentYear: e.target.value })} />

      <div className="space-y-2">
        {CRITERIA.map(([key, label]) => (
          <fieldset key={key} className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <legend className="sr-only">{label}</legend>
            <span className="text-sm font-bold" aria-hidden>{label}</span>
            <div className="flex">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  aria-label={`${label}: ${star} of 5`}
                  aria-pressed={data.ratings[key] === star}
                  onClick={() => setData({ ...data, ratings: { ...data.ratings, [key]: star } })}
                  className="grid h-12 w-12 place-items-center rounded-full hover:bg-surface-muted"
                >
                  <Star className={cn('h-8 w-8', star <= (data.ratings[key] ?? 0) ? 'fill-star text-star' : 'text-text-muted')} aria-hidden />
                </button>
              ))}
            </div>
          </fieldset>
        ))}
      </div>

      <label className="block text-sm font-medium">
        Your review (at least 50 characters)
        <textarea required minLength={50} maxLength={5000} value={data.comment} onChange={(e) => setData({ ...data, comment: e.target.value })} className="field mt-1 h-40 py-3" />
        <span className="text-xs text-text-muted">{data.comment.trim().length} characters</span>
      </label>
      <label className="block text-sm">
        Evidence, optional (JPEG or PNG). Only moderators see it.
        <input type="file" accept="image/jpeg,image/png" onChange={(e) => setEvidence(e.target.files?.[0] ?? null)} className="mt-1 block w-full text-sm file:mr-3 file:min-h-11 file:rounded-full file:border-0 file:bg-primary-soft file:px-4 file:font-bold file:text-primary" />
      </label>
      <label className="flex items-center gap-3 min-h-11 text-sm">
        <input type="checkbox" checked={data.isAnonymous} onChange={(e) => setData({ ...data, isAnonymous: e.target.checked })} className="w-5 h-5 accent-primary" />
        Post under a pseudonym (recommended)
      </label>
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      <Button type="submit" size="large" disabled={busy}>{busy ? 'Submitting...' : 'Submit review'}</Button>
    </form>
  );
}
