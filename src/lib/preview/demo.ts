// Preview branch only. Never merge this into main.
import { cookies } from 'next/headers';

/** A preview build with no database shows the starting data and saves nothing. */
export const isDemo = () => process.env.VERCEL_ENV === 'preview' && !process.env.DATABASE_URL && !process.env.POSTGRES_PRISMA_URL;

/** out: no account. in: signed in. card: signed in, with the card at a moderator. */
export const demoState = async () => (await cookies()).get('demo')?.value ?? 'out';
