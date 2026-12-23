/**
 * Server settings, whether they were typed into the host by hand or synced by
 * Supabase's Vercel integration under its own names. Server only: the values
 * here must never reach client code.
 */
import { hkdfSync } from 'node:crypto';

type Env = Record<string, string | undefined>;

/** The integration's pooled line, tuned for Prisma on serverless functions. */
function forPrisma(line: string) {
  try {
    const url = new URL(line);
    url.searchParams.set('pgbouncer', 'true');
    if (!url.searchParams.has('connection_limit')) url.searchParams.set('connection_limit', '1');
    return url.toString();
  } catch {
    return line; // Leave it to Prisma to report a malformed address.
  }
}

/** Fill in the two names the Prisma schema reads. Hand-set values win. */
export function applyDatabaseEnv(env: Env = process.env) {
  if (!env.DATABASE_URL && env.POSTGRES_PRISMA_URL) env.DATABASE_URL = forPrisma(env.POSTGRES_PRISMA_URL);
  if (!env.DIRECT_URL && env.POSTGRES_URL_NON_POOLING) env.DIRECT_URL = env.POSTGRES_URL_NON_POOLING;
}

export function supabaseKey(env: Env = process.env) {
  return env.SUPABASE_SECRET_KEY || env.SUPABASE_SERVICE_ROLE_KEY;
}

/**
 * NEXTAUTH_SECRET when set. Otherwise a key derived from the Supabase secret
 * key, which only the server holds. Rotating that key signs everyone out.
 */
export function authSecret(env: Env = process.env) {
  if (env.NEXTAUTH_SECRET) return env.NEXTAUTH_SECRET;
  const source = supabaseKey(env);
  if (!source) return undefined;
  return Buffer.from(hkdfSync('sha256', source, '', 'univox/nextauth-secret/v1', 32)).toString('base64');
}

/** Pseudonyms must never be computed from a public fallback in production. */
export function pseudonymSecret(env: Env = process.env) {
  const secret = authSecret(env);
  if (secret) return secret;
  if (env.NODE_ENV === 'production') throw new Error('Set NEXTAUTH_SECRET or SUPABASE_SECRET_KEY');
  return 'development-only';
}
