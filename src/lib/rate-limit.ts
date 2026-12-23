import { createHash } from 'node:crypto';

/**
 * Fixed time windows. The key names the limit, the caller and the window; the
 * caller (an IP address or email) is stored only as a hash.
 */
export function rateWindow(scope: string, caller: string, windowMs: number, now: number = Date.now()) {
  const window = Math.floor(now / windowMs);
  const who = createHash('sha256').update(caller).digest('hex').slice(0, 32);
  return { key: `${scope}:${who}:${window}`, expiresAt: new Date((window + 1) * windowMs) };
}
