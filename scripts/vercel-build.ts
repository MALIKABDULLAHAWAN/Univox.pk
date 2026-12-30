/** The Vercel build: set up the database, then build the app. */
import { execSync } from 'node:child_process';
import { applyDatabaseEnv } from '../src/lib/server-env.ts';

applyDatabaseEnv();

// Preview and production share one database, so a preview build must not change it.
const database = [
  'prisma db push --skip-generate',
  'prisma db execute --file prisma/lock-down.sql --schema prisma/schema.prisma',
  'prisma db seed',
];

for (const command of ['prisma generate', ...(process.env.VERCEL_ENV === 'preview' ? [] : database), 'next build']) {
  execSync(command, { stdio: 'inherit' });
}
