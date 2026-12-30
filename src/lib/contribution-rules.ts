/** The rules for what students add, free of the database so they can be tested. */

export const AGREEMENTS_TO_PUBLISH = 5;
export const PENDING_PER_STUDENT = 5;
export const DAYS_BEFORE_ADMIN = 14;
export const MIN_REASON_LENGTH = 10;

/** No department means the university as a whole, which any of its students may write about. */
export function canWriteIn(own: string | null, departmentId: string | null): boolean {
  return departmentId === null || own === departmentId;
}

/** Five classmates and nobody against. One disagreement holds it for an admin. */
export function goesLive(item: { agree: number; disagree: number; needsAdmin: boolean }): boolean {
  return !item.needsAdmin && item.disagree === 0 && item.agree >= AGREEMENTS_TO_PUBLISH;
}

/** Why an admin should decide this one now, or null while classmates still can. */
export function adminReason(item: { disagree: number; needsAdmin: boolean; createdAt: Date }, now: Date): string | null {
  if (item.disagree > 0) return 'A classmate disagreed';
  if (item.needsAdmin) return 'Held by the text filter';
  if (now.getTime() - item.createdAt.getTime() >= DAYS_BEFORE_ADMIN * 24 * 60 * 60 * 1000) return 'Open for two weeks';
  return null;
}

/** "cs-101", "CS 101" and "CS101" are one code. */
export const codeKey = (code: string) => code.toUpperCase().replace(/[^A-Z0-9]/g, '');

export const titleKey = (title: string) =>
  title
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ')
    .trim();

/**
 * One course as two study plans spell it: "Database Systems" and "Database System",
 * "A & B" and "A, B", "Technology (ICT)" and "Technology".
 */
export const courseKey = (title: string) =>
  titleKey(title.replace(/\((?:A?ICT|PBUH)\)/g, ' '))
    .split(' ')
    .filter((w) => w !== 'and')
    .map((w) => w.replace(/(?<=[^s]{3})s$/, ''))
    .join(' ');

/** The listed course with the same code or title. `ignoreId` is the one being corrected. */
export function findDuplicate<T extends { id: string; code: string | null; title: string }>(
  listed: T[],
  wanted: { code: string; title: string },
  ignoreId?: string | null
): T | undefined {
  return listed.find(
    (c) => c.id !== ignoreId && ((c.code !== null && codeKey(wanted.code) !== '' && codeKey(c.code) === codeKey(wanted.code)) || courseKey(c.title) === courseKey(wanted.title))
  );
}

/** A web address for a new course that no other course in the department has. */
export function courseSlug(code: string, taken: Set<string>): string {
  const base = code.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'course';
  let slug = base;
  for (let n = 2; taken.has(slug); n++) slug = `${base}-${n}`;
  return slug;
}
