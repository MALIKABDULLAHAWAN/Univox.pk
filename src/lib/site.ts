/** The site's own address, for links that leave it. Vercel names the live one. */
export function siteUrl(env: Record<string, string | undefined> = process.env) {
  if (env.NEXTAUTH_URL) return env.NEXTAUTH_URL.replace(/\/$/, '');
  if (env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return 'http://localhost:3000';
}
