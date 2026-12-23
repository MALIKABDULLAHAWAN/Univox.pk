/**
 * Public pages read the same data for everyone, so it is cached briefly to stay
 * inside free hosting limits and dropped as soon as moderation changes it.
 */
import { revalidateTag } from 'next/cache';

export const PUBLIC_DATA = 'public-data';
export const PUBLIC_DATA_SECONDS = 300;

export function refreshPublicData() {
  revalidateTag(PUBLIC_DATA, { expire: 0 });
}
