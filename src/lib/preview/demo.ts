// Preview branch only. Never merge this into main.

/** A preview build with no database shows the starting data and saves nothing. */
export const isDemo = () =>
  process.env.VERCEL_ENV === 'preview' && !process.env.DATABASE_URL && !process.env.POSTGRES_PRISMA_URL;
