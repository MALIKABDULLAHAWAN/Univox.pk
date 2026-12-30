'use client';

import { useId, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ThumbsDown, ThumbsUp } from 'lucide-react';
import Button from '@/components/ui/Button';
import TextInput from '@/components/ui/TextInput';
import { apiRequest } from '@/components/api-client';

/** Sends one request, keeps its message beside the button, and reloads the page's data. */
function useSend() {
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const router = useRouter();
  const send = async (url: string, method: string, body: unknown, done: string) => {
    setBusy(true);
    setNote('');
    try {
      await apiRequest(url, method, body);
      setNote(done);
      // A vote or a withdrawal changes what the bell should count.
      window.dispatchEvent(new Event('univox:notifications'));
      router.refresh();
      return true;
    } catch (e) {
      setNote((e as Error).message);
      return false;
    } finally {
      setBusy(false);
    }
  };
  const message = note && <p role="status" className="text-sm font-medium">{note}</p>;
  return { busy, send, message };
}

export function VoteButtons({ id, mine }: { id: string; mine?: boolean }) {
  const [objecting, setObjecting] = useState(false);
  const [reason, setReason] = useState('');
  const { busy, send, message } = useSend();
  const uid = useId();
  const vote = (body: object, done: string) => send(`/api/contributions/${id}/vote`, 'POST', body, done);

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant={mine === true ? 'primary' : 'secondary'} disabled={busy || mine === true} onClick={() => vote({ agree: true }, 'Thanks. Your vote is in.')} className="gap-2">
          <ThumbsUp className="h-4 w-4" aria-hidden /> {mine === true ? 'You agreed' : 'This is right'}
        </Button>
        <Button type="button" variant="secondary" disabled={busy} aria-expanded={objecting} onClick={() => setObjecting(!objecting)} className="gap-2">
          <ThumbsDown className="h-4 w-4" aria-hidden /> {mine === false ? 'You disagreed' : 'Something is wrong'}
        </Button>
      </div>
      {objecting && (
        <form
          className="space-y-2"
          onSubmit={async (e) => {
            e.preventDefault();
            if (await vote({ agree: false, reason }, 'Sent. It stays off the site until the admin looks.')) setObjecting(false);
          }}
        >
          <TextInput id={uid} label="What is wrong?" required minLength={10} maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} />
          <Button type="submit" variant="secondary" disabled={busy}>Send disagreement</Button>
        </form>
      )}
      {message}
    </div>
  );
}

export function Withdraw({ id }: { id: string }) {
  const { busy, send, message } = useSend();
  return (
    <div className="space-y-1">
      <Button type="button" variant="secondary" size="compact" disabled={busy} onClick={() => send(`/api/contributions/${id}`, 'DELETE', undefined, 'Taken back.')}>
        Take it back
      </Button>
      {message}
    </div>
  );
}

type Current = { title?: string; code?: string; semester?: number | null; credits?: string | null; details?: string | null; sourceUrl?: string | null };

/** A new course or note, or the correction of one that is already listed. */
export function AddContribution({ departmentId, kind, fixes, current = {}, label }: { departmentId: string; kind: 'COURSE' | 'INFO'; fixes?: string; current?: Current; label: string }) {
  const start = {
    title: current.title ?? '',
    code: current.code ?? '',
    semester: current.semester ? String(current.semester) : '',
    credits: current.credits ?? '',
    details: current.details ?? '',
    sourceUrl: current.sourceUrl ?? '',
  };
  const [data, setData] = useState(start);
  const [open, setOpen] = useState(false);
  const { busy, send, message } = useSend();
  const uid = useId();
  const set = (key: keyof typeof start) => (e: { target: { value: string } }) => setData({ ...data, [key]: e.target.value });

  return (
    <div className="space-y-3">
      <Button type="button" variant="secondary" aria-expanded={open} onClick={() => setOpen(!open)}>{label}</Button>
      {open && (
        <form
          className="card space-y-3 p-5"
          onSubmit={async (e) => {
            e.preventDefault();
            const { title, code, semester, credits, details } = data;
            const sourceUrl = data.sourceUrl.trim();
            const body =
              kind === 'COURSE'
                ? { kind, departmentId, title, code, semester: semester ? Number(semester) : undefined, credits, sourceUrl, fixesCourseId: fixes }
                : { kind, departmentId, title, details, sourceUrl: sourceUrl || undefined, replacesId: fixes };
            if (await send('/api/contributions', 'POST', body, 'Sent. It goes live once five classmates agree and none disagrees.')) {
              setData(start);
              setOpen(false);
            }
          }}
        >
          {kind === 'COURSE' ? (
            <>
              <TextInput id={`${uid}-code`} label="Course code" placeholder="e.g. CS101" required={!fixes} maxLength={20} value={data.code} onChange={set('code')} />
              <TextInput id={`${uid}-title`} label="Course name" required minLength={3} maxLength={120} value={data.title} onChange={set('title')} />
              <label className="block text-sm font-medium">
                Semester
                <select value={data.semester} onChange={set('semester')} className="field mt-1.5">
                  <option value="">{fixes ? 'As in the study plan' : 'Elective, or no set semester'}</option>
                  {Array.from({ length: 10 }, (_, i) => String(i + 1)).map((n) => <option key={n} value={n}>Semester {n}</option>)}
                </select>
              </label>
              <TextInput id={`${uid}-credits`} label="Credit hours" placeholder="3 or 3+1" required={!fixes} pattern="\d{1,2}(\+\d{1,2})?" value={data.credits} onChange={set('credits')} />
              <TextInput id={`${uid}-link`} label="Link to the official outline" type="url" placeholder="https://" required maxLength={500} value={data.sourceUrl} onChange={set('sourceUrl')} />
            </>
          ) : (
            <>
              <TextInput id={`${uid}-title`} label="Title" required minLength={3} maxLength={120} value={data.title} onChange={set('title')} />
              <label className="block text-sm font-medium">
                What should your classmates know?
                <textarea required minLength={20} maxLength={1000} value={data.details} onChange={set('details')} className="field mt-1.5 h-32 py-3" />
              </label>
              <TextInput id={`${uid}-link`} label="Official link (if there is one)" type="url" placeholder="https://" maxLength={500} value={data.sourceUrl} onChange={set('sourceUrl')} />
            </>
          )}
          <Button type="submit" disabled={busy}>{busy ? 'Sending...' : 'Send to classmates'}</Button>
        </form>
      )}
      {message}
    </div>
  );
}

export function DepartmentPicker({ groups }: { groups: { university: string; departments: { id: string; name: string }[] }[] }) {
  const [value, setValue] = useState('');
  const { busy, send, message } = useSend();

  return (
    <form
      className="space-y-3"
      onSubmit={(e) => {
        e.preventDefault();
        const name = groups.flatMap((g) => g.departments).find((d) => d.id === value)?.name;
        if (window.confirm(`Set ${name} as your department? You can choose only once. Only a univox admin can change it later.`)) {
          send('/api/account', 'PATCH', { departmentId: value }, 'Department saved.');
        }
      }}
    >
      <label className="block text-sm font-medium">
        Your department
        <select required value={value} onChange={(e) => setValue(e.target.value)} className="field mt-1.5">
          <option value="">Choose one</option>
          {groups.map((g) => (
            <optgroup key={g.university} label={g.university}>
              {g.departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </optgroup>
          ))}
        </select>
      </label>
      <p className="text-xs text-text-muted">You can read every department. You add, review and vote only in your own, and you choose it once.</p>
      <Button type="submit" disabled={busy || !value}>Save department</Button>
      {message}
    </form>
  );
}

export function ContributionDecision({ id, live }: { id: string; live?: boolean }) {
  const [note, setNote] = useState('');
  const { busy, send, message } = useSend();
  const act = (action: string) => send(`/api/moderation/contributions/${id}`, 'POST', { action, note: note || undefined }, 'Done.');

  return (
    <div className="space-y-2">
      <input value={note} onChange={(e) => setNote(e.target.value)} aria-label="Reason" placeholder="Reason, needed to turn down" className="field w-full" />
      <div className="flex flex-wrap gap-2">
        {live ? (
          <Button type="button" variant="secondary" disabled={busy} onClick={() => act('remove')} className="text-danger">Remove</Button>
        ) : (
          <>
            <Button type="button" disabled={busy} onClick={() => act('approve')}>Publish</Button>
            <Button type="button" variant="secondary" disabled={busy} onClick={() => act('reject')} className="text-danger">Turn down</Button>
          </>
        )}
      </div>
      {message}
    </div>
  );
}

export function ResetDepartment() {
  const [email, setEmail] = useState('');
  const { busy, send, message } = useSend();

  return (
    <form
      className="space-y-3"
      onSubmit={async (e) => {
        e.preventDefault();
        if (await send('/api/moderation/department', 'POST', { email }, 'Cleared. They can choose again in Settings.')) setEmail('');
      }}
    >
      <TextInput label="Student's sign-in email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
      <Button type="submit" variant="secondary" disabled={busy}>Clear their department</Button>
      {message}
    </form>
  );
}
