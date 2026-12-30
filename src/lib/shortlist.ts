/**
 * The shortlist of someone without an account. It lives in a cookie on their
 * own device, so pages can be drawn with it already filled in and nothing about
 * it is stored on the server. Signing in moves it into the account.
 */
export const SHORTLIST_COOKIE = 'univox_saved';
export const SHORTLIST_MAX = 30;

const SLUG = /^[a-z0-9-]{1,120}$/;

/** Reads a cookie value. Anything that is not a slug is dropped. */
export function parseShortlist(value: string | undefined | null): string[] {
  return [...new Set((value ?? '').split('.').filter((slug) => SLUG.test(slug)))].slice(0, SHORTLIST_MAX);
}

/** Newest first, so a full list drops the oldest. */
export function withSaved(list: string[], slug: string, saved: boolean): string[] {
  const rest = list.filter((s) => s !== slug);
  return saved ? parseShortlist([slug, ...rest].join('.')) : rest;
}

const YEAR = 365 * 24 * 60 * 60;

export function readShortlist(): string[] {
  return parseShortlist(document.cookie.split('; ').find((c) => c.startsWith(`${SHORTLIST_COOKIE}=`))?.split('=')[1]);
}

export function writeShortlist(list: string[]) {
  const secure = location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${SHORTLIST_COOKIE}=${list.join('.')}; Path=/; Max-Age=${list.length ? YEAR : 0}; SameSite=Lax${secure}`;
}
