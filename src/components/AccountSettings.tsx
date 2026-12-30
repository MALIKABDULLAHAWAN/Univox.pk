'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Monitor, Moon, Sun } from 'lucide-react';
import Button from '@/components/ui/Button';
import TextInput from '@/components/ui/TextInput';
import { apiRequest } from '@/components/api-client';
import { passwordProblems } from '@/lib/password';
import { cn } from '@/lib/utils';

/** Sends one change and reports how it went. */
function useSave() {
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const router = useRouter();

  const save = async (body: object, done: string) => {
    setBusy(true);
    setNote(null);
    try {
      await apiRequest('/api/account', 'PATCH', body);
      setNote({ ok: true, text: done });
      router.refresh();
      return true;
    } catch (e) {
      setNote({ ok: false, text: (e as Error).message });
      return false;
    } finally {
      setBusy(false);
    }
  };

  const message = note && (
    <p role={note.ok ? 'status' : 'alert'} className={cn('text-sm font-medium', !note.ok && 'text-danger')}>{note.text}</p>
  );
  return { busy, save, message };
}

export function NameForm({ name }: { name: string }) {
  const [value, setValue] = useState(name);
  const { busy, save, message } = useSave();

  return (
    <form
      className="space-y-3"
      onSubmit={(e) => {
        e.preventDefault();
        save({ name: value }, 'Name saved.');
      }}
    >
      <TextInput label="Display name" autoComplete="nickname" helperText="A nickname is fine. It shows only on reviews where you choose to show it." required minLength={2} maxLength={60} value={value} onChange={(e) => setValue(e.target.value)} />
      <Button type="submit" disabled={busy || value.trim() === name}>Save name</Button>
      {message}
    </form>
  );
}

export function PasswordForm() {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const { busy, save, message } = useSave();
  const problems = passwordProblems(next);

  return (
    <form
      className="space-y-3"
      onSubmit={async (e) => {
        e.preventDefault();
        if (await save({ currentPassword: current, newPassword: next }, 'Password changed.')) {
          setCurrent('');
          setNext('');
        }
      }}
    >
      <TextInput label="Current password" type="password" autoComplete="current-password" required value={current} onChange={(e) => setCurrent(e.target.value)} />
      <TextInput label="New password" type="password" autoComplete="new-password" required helperText={next && problems.length ? `Needs: ${problems.join(', ')}` : 'At least 8 characters with a number.'} value={next} onChange={(e) => setNext(e.target.value)} />
      <Button type="submit" disabled={busy || !current || problems.length > 0}>Change password</Button>
      <p className="text-xs text-text-muted">Changing it does not sign out devices that are already signed in.</p>
      {message}
    </form>
  );
}

const SHOW_WARNING = 'Your name will show on your published reviews. Anyone who saw them under a code may connect the two. Continue?';

/** For every review at once. */
export function NameOnReviews({ total, shown }: { total: number; shown: number }) {
  const { busy, save, message } = useSave();

  return (
    <div className="space-y-3">
      <p className="text-sm">
        {!total ? 'You have no reviews yet. New ones hide your name unless you untick “Hide my name”.' : shown ? `Your name shows on ${shown} of ${total} ${total === 1 ? 'review' : 'reviews'}.` : 'Your name is hidden on all your reviews.'}
      </p>
      {total > 0 && (
        <div className="flex flex-wrap gap-2">
          <Button type="button" disabled={busy || shown === 0} onClick={() => save({ hideName: true }, 'Your name is now hidden on all your reviews.')}>
            Hide on all
          </Button>
          <Button type="button" variant="secondary" disabled={busy || shown === total} onClick={() => window.confirm(SHOW_WARNING) && save({ hideName: false }, 'Your name now shows on your reviews.')}>
            Show on all
          </Button>
        </div>
      )}
      {message}
    </div>
  );
}

/** For one review, on its card. */
export function ReviewName({ reviewId, hidden }: { reviewId: string; hidden: boolean }) {
  const { busy, save, message } = useSave();

  return (
    <div className="space-y-1">
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-sm">
        <span className="text-text-muted">{hidden ? 'Your name is hidden' : 'Shows your name'}</span>
        <button
          type="button"
          disabled={busy}
          className="min-h-11 px-2 font-bold text-primary disabled:opacity-50"
          onClick={() => (hidden ? window.confirm(SHOW_WARNING) : true) && save({ hideName: !hidden, reviewId }, 'Saved.')}
        >
          {hidden ? 'Show my name' : 'Hide my name'}
        </button>
      </div>
      {message}
    </div>
  );
}

const THEMES = [
  ['system', 'Device', Monitor],
  ['light', 'Light', Sun],
  ['dark', 'Dark', Moon],
] as const;

export function ThemePicker() {
  const [theme, setTheme] = useState<string | null>(null);

  // The switch in the top bar changes the same setting, so follow it.
  useEffect(() => {
    const root = document.documentElement;
    const read = () => setTheme(root.dataset.theme ?? 'system');
    read();
    const watch = new MutationObserver(read);
    watch.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    return () => watch.disconnect();
  }, []);

  const choose = (next: string) => {
    const root = document.documentElement;
    if (next === 'system') delete root.dataset.theme;
    else root.dataset.theme = next;
    try {
      if (next === 'system') localStorage.removeItem('theme');
      else localStorage.setItem('theme', next);
    } catch {
      // Private browsing: the choice lasts until the page closes.
    }
  };

  return (
    <div role="group" aria-label="Theme" className="grid grid-cols-3 gap-1 rounded-full bg-surface-muted p-1">
      {THEMES.map(([value, label, Icon]) => (
        <button
          key={value}
          type="button"
          aria-pressed={theme === value}
          onClick={() => choose(value)}
          className={cn('flex min-h-11 items-center justify-center gap-2 rounded-full text-sm font-bold', theme === value ? 'bg-surface text-text shadow-sm' : 'text-text-muted')}
        >
          <Icon className="h-4 w-4" aria-hidden />
          {label}
        </button>
      ))}
    </div>
  );
}
