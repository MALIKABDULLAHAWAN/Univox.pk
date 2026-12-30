'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { BookOpen, GraduationCap, Search as SearchIcon } from 'lucide-react';
import Avatar from '@/components/Avatar';
import { shortName } from '@/lib/labels';
import { findUniversities, type SearchEntry } from '@/lib/search-entry';
import type { StudyMatches } from '@/lib/study-search';
import { MIN_STUDY_QUERY } from '@/lib/study-words';

type Props = {
  /** Where the form goes when it is submitted, with or without JavaScript. */
  action: string;
  label: string;
  placeholder: string;
  defaultValue?: string;
  /** What picking a university does: open it, review it, or add it to a comparison. */
  pick?: 'open' | 'review' | 'compare';
  /** Universities already in the comparison. */
  chosen?: string[];
};

let index: Promise<SearchEntry[]> | undefined;
/** Fetched when someone first taps the box, then kept for the visit. */
function loadIndex() {
  index ??= fetch('/api/search/index').then((r) => (r.ok ? r.json() : Promise.reject(new Error()))).catch(() => {
    index = undefined;
    return [];
  });
  return index;
}

export default function SearchBox({ action, label, placeholder, defaultValue = '', pick = 'open', chosen = [] }: Props) {
  const [q, setQ] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const [entries, setEntries] = useState<SearchEntry[]>([]);
  const [study, setStudy] = useState<{ q: string; matches: StudyMatches } | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const typed = q.trim();
  const withCourses = pick === 'open' && typed.length >= MIN_STUDY_QUERY;

  useEffect(() => {
    if (!open || !withCourses) return;
    const stop = new AbortController();
    // Wait for a pause in typing, so a word costs one request and not one a letter.
    const timer = setTimeout(() => {
      fetch(`/api/search/study?q=${encodeURIComponent(typed.toLowerCase())}`, { signal: stop.signal })
        .then((r) => (r.ok ? r.json() : null))
        .then((matches) => matches && setStudy({ q: typed, matches }))
        .catch(() => {});
    }, 300);
    return () => {
      clearTimeout(timer);
      stop.abort();
    };
  }, [open, withCourses, typed]);

  const href = (slug: string) => {
    if (pick === 'review') return `/review/new?university=${slug}`;
    if (pick === 'compare') return `/compare?${[...chosen, slug].map((s) => `u=${s}`).join('&')}`;
    return `/universities/${slug}`;
  };

  const universities = typed.length > 1 ? findUniversities(entries, typed).filter((u) => !chosen.includes(u.slug)).slice(0, 5) : [];
  const waiting = withCourses && study?.q !== typed;
  const matches = withCourses && study ? study.matches : null;
  const nothing = !universities.length && !matches?.programs.length && !matches?.courses.length;
  const row = 'flex min-h-14 items-center gap-3 rounded-2xl px-2 py-1.5 hover:bg-surface-muted focus-visible:bg-surface-muted';
  const heading = 'px-2 pb-1 pt-3 text-xs font-bold text-text-muted';
  const close = () => setOpen(false);

  return (
    <div
      ref={box}
      className="relative"
      onBlur={(e) => {
        if (!box.current?.contains(e.relatedTarget)) close();
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') close();
      }}
    >
      <form action={action} method="get" role="search">
        <SearchIcon className="pointer-events-none absolute left-4 top-3.5 h-5 w-5 text-text-muted" aria-hidden />
        <input
          name="q"
          type="search"
          autoComplete="off"
          enterKeyHint="search"
          value={q}
          aria-label={label}
          placeholder={placeholder}
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
          }}
          onFocus={() => {
            setOpen(true);
            loadIndex().then(setEntries);
          }}
          className="field rounded-full pl-12"
        />
        {chosen.map((slug) => <input key={slug} type="hidden" name="u" value={slug} />)}
      </form>

      {open && typed.length > 1 && entries.length > 0 && (
        <div className="absolute inset-x-0 top-full z-30 mt-2 max-h-[60vh] overflow-y-auto rounded-3xl border border-border bg-surface p-2 shadow-xl" onMouseDown={(e) => e.preventDefault()}>
          {universities.length > 0 && <p className={heading}>Universities</p>}
          {universities.map((u) => (
            <Link key={u.slug} href={href(u.slug)} prefetch={false} onClick={close} className={row}>
              <Avatar name={u.name} slug={u.slug} />
              <span className="min-w-0">
                <span className="line-clamp-2 text-sm font-bold leading-tight">{u.name}</span>
                <span className="block truncate text-xs text-text-muted">{u.city}</span>
              </span>
            </Link>
          ))}
          {matches && matches.programs.length > 0 && <p className={heading}>Programs, semester by semester</p>}
          {matches?.programs.map((p) => (
            <Link key={p.href} href={p.href} prefetch={false} onClick={close} className={row}>
              <GraduationCap className="mx-3 h-5 w-5 shrink-0 text-primary" aria-hidden />
              <span className="min-w-0">
                <span className="line-clamp-2 text-sm font-bold leading-tight">{p.name}</span>
                <span className="block truncate text-xs text-text-muted">{shortName(p.university)}</span>
              </span>
            </Link>
          ))}
          {matches && matches.courses.length > 0 && <p className={heading}>Courses</p>}
          {matches?.courses.map((c) => (
            <Link key={`${c.href}-${c.title}`} href={c.href} prefetch={false} onClick={close} className={row}>
              <BookOpen className="mx-3 h-5 w-5 shrink-0 text-primary" aria-hidden />
              <span className="min-w-0">
                <span className="line-clamp-2 text-sm font-bold leading-tight">{c.title}</span>
                <span className="block truncate text-xs text-text-muted">{shortName(c.university)} · Semester {c.semester}</span>
              </span>
            </Link>
          ))}
          <p role="status" className={nothing ? 'p-3 text-sm text-text-muted' : 'sr-only'}>
            {!nothing ? 'Suggestions are listed below the search box.' : waiting ? 'Looking…' : 'Nothing found. Try a short name, a city or a subject.'}
          </p>
        </div>
      )}
    </div>
  );
}
