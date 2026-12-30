/** Shorter than this matches half the catalogue. */
export const MIN_STUDY_QUERY = 3;

const SMALL_WORDS = new Set(['the', 'of', 'and', 'in', 'to', 'for', 'at', 'university']);

/** The words worth looking up. Letters and digits only, so nothing typed acts as a wildcard. */
export function studyWords(q: string): string[] {
  const words = q.toLowerCase().slice(0, 80).split(/[^a-z0-9]+/).filter((w) => w.length > 1 && !SMALL_WORDS.has(w));
  return [...new Set(words)].slice(0, 5);
}
