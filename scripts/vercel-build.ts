/** The Vercel build: set up the database, then build the app. */
import { execSync } from 'node:child_process';
import { applyDatabaseEnv } from '../src/lib/server-env.ts';

applyDatabaseEnv();

for (const command of [
  'prisma generate',
  'prisma db push --skip-generate',
  'prisma db execute --file prisma/lock-down.sql --schema prisma/schema.prisma',
  'prisma db seed',
  'next build',
]) {
  execSync(command, { stdio: 'inherit' });
}
