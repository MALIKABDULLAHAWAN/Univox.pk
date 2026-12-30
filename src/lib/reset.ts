/**
 * Password reset links, with nothing stored. The link is signed over the current
 * password hash, so it stops working once the password changes.
 */
import { createHmac, timingSafeEqual } from 'node:crypto';

export const RESET_LIFETIME_MS = 30 * 60 * 1000;

const sign = (secret: string, userId: string, expires: string, passwordHash: string | null) =>
  createHmac('sha256', secret).update(['univox/password-reset/v1', userId, expires, passwordHash ?? ''].join('\n')).digest('base64url');

export function resetToken(secret: string, userId: string, passwordHash: string | null, now = Date.now()): string {
  const expires = (now + RESET_LIFETIME_MS).toString(36);
  return `${userId}.${expires}.${sign(secret, userId, expires, passwordHash)}`;
}

/** Whose link it says it is. Proven only by `resetTokenValid`. */
export const resetTokenUser = (token: string) => token.split('.')[0];

export function resetTokenValid(secret: string, token: string, passwordHash: string | null, now = Date.now()): boolean {
  const [userId, expires, signature, extra] = token.split('.');
  if (!userId || !expires || !signature || extra !== undefined) return false;
  if (!(parseInt(expires, 36) > now)) return false;
  const given = Buffer.from(signature);
  const expected = Buffer.from(sign(secret, userId, expires, passwordHash));
  return given.length === expected.length && timingSafeEqual(given, expected);
}
