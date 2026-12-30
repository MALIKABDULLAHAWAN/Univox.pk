/**
 * Proving a student can read mail at their university: we send a short code to
 * an address on the university's domain and they type it in. Only keyed hashes
 * of the address and the code are stored.
 *
 * The database, the rate limiter and the mail sender are passed in, so tests can
 * run the whole flow with stand-ins.
 */
import { createHmac, randomInt, timingSafeEqual } from 'node:crypto';

export const CODE_LIFETIME_MS = 10 * 60 * 1000;
export const CODE_TRIES = 5;

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
/** Stays under the 300 a day that Brevo's free plan sends. */
export const SENDS_PER_DAY_FOR_EVERYONE = 250;

export interface PendingCode {
  emailHash: string;
  codeHash: string;
  expiresAt: Date;
}

export interface VerificationStore {
  /** Replaces any earlier code and starts its count of tries again. */
  saveCode(userId: string, universityId: string, code: PendingCode): Promise<void>;
  getCode(userId: string, universityId: string): Promise<PendingCode | null>;
  /** Counts one try, in one step. False when none are left. */
  useTry(userId: string, universityId: string, max: number): Promise<boolean>;
  dropCode(userId: string, universityId: string): Promise<void>;
  /** Marks the account verified. False when another account has used the address. */
  claim(userId: string, universityId: string, emailHash: string): Promise<boolean>;
}

export interface VerificationDeps {
  store: VerificationStore;
  allow(scope: string, caller: string, limit: number, windowMs: number): Promise<boolean>;
  send(email: string, code: string): Promise<boolean>;
  secret: string;
  now?: () => Date;
}

export type Problem = { status: number; error: string };

/** True when the address is on one of the domains or a subdomain of one. */
export function emailMatchesDomains(email: string, domains: string[]): boolean {
  const parts = email.trim().toLowerCase().split('@');
  if (parts.length !== 2 || !parts[0] || !parts[1]) return false;
  const host = parts[1];
  return domains.some((domain) => {
    const d = domain.toLowerCase();
    return host === d || host.endsWith(`.${d}`);
  });
}

/** One spelling per mailbox: lower case, without a "+tag". Null if it is not an address. */
export function normalizeEmail(email: string): string | null {
  const match = /^([^@\s,;<>"]+)@([a-z0-9-]+(?:\.[a-z0-9-]+)+)$/.exec(email.trim().toLowerCase());
  if (!match) return null;
  const local = match[1].split('+')[0];
  return local ? `${local}@${match[2]}` : null;
}

function keyed(secret: string, ...parts: string[]) {
  return createHmac('sha256', secret).update(parts.join('\n')).digest('hex');
}

export const hashAddress = (secret: string, email: string) => keyed(secret, 'univox/uni-address/v1', email);

const hashCode = (secret: string, userId: string, universityId: string, code: string) =>
  keyed(secret, 'univox/email-code/v1', userId, universityId, code);

export async function requestCode(
  deps: VerificationDeps,
  input: { userId: string; ip: string; universityId: string; domains: string[]; email: string }
): Promise<Problem | null> {
  const email = normalizeEmail(input.email);
  if (!email || !emailMatchesDomains(email, input.domains)) {
    const accepted = input.domains.map((d) => `@${d}`).join(' or ');
    return { status: 400, error: `Use your university address, ending in ${accepted}` };
  }
  const emailHash = hashAddress(deps.secret, email);

  if (!(await deps.allow('code-gap', input.userId, 1, MINUTE))) {
    return { status: 429, error: 'Wait a minute before asking for another code' };
  }
  // The shared daily total comes last, so refused requests do not use it up.
  const withinLimits =
    (await deps.allow('code-account', input.userId, 5, DAY)) &&
    (await deps.allow('code-address', emailHash, 3, HOUR)) &&
    (await deps.allow('code-ip', input.ip, 20, HOUR)) &&
    (await deps.allow('code-all', 'all', SENDS_PER_DAY_FOR_EVERYONE, DAY));
  if (!withinLimits) {
    return { status: 429, error: 'No more codes can be sent for now. Try later, or upload your student card.' };
  }

  const code = String(randomInt(0, 1_000_000)).padStart(6, '0');
  const now = deps.now?.() ?? new Date();
  await deps.store.saveCode(input.userId, input.universityId, {
    emailHash,
    codeHash: hashCode(deps.secret, input.userId, input.universityId, code),
    expiresAt: new Date(now.getTime() + CODE_LIFETIME_MS),
  });
  if (!(await deps.send(email, code))) {
    await deps.store.dropCode(input.userId, input.universityId);
    return { status: 503, error: 'The code could not be sent. Try later, or upload your student card.' };
  }
  return null;
}

export async function confirmCode(
  deps: VerificationDeps,
  input: { userId: string; universityId: string; code: string }
): Promise<Problem | null> {
  if (!(await deps.allow('code-check', input.userId, 20, DAY))) {
    return { status: 429, error: 'Too many tries today. Try again tomorrow.' };
  }
  const pending = await deps.store.getCode(input.userId, input.universityId);
  if (!pending || pending.expiresAt <= (deps.now?.() ?? new Date())) {
    return { status: 400, error: 'That code has expired. Ask for a new one.' };
  }
  if (!(await deps.store.useTry(input.userId, input.universityId, CODE_TRIES))) {
    return { status: 400, error: 'Too many wrong tries. Ask for a new code.' };
  }
  const given = Buffer.from(hashCode(deps.secret, input.userId, input.universityId, input.code));
  const expected = Buffer.from(pending.codeHash);
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) {
    return { status: 400, error: 'That code is not right' };
  }
  // Said only now, to someone who has shown they can read the mailbox.
  if (!(await deps.store.claim(input.userId, input.universityId, pending.emailHash))) {
    return { status: 409, error: 'This university address has already verified another account' };
  }
  return null;
}
