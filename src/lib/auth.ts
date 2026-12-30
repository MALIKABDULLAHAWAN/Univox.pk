import type { NextAuthOptions } from 'next-auth';
import GoogleProvider from 'next-auth/providers/google';
import CredentialsProvider from 'next-auth/providers/credentials';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { allowRequest } from '@/lib/limiter';
import { authSecret } from '@/lib/server-env';

export const googleEnabled = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);

export const authOptions: NextAuthOptions = {
  providers: [
    ...(googleEnabled
      ? [
          GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID!,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
          }),
        ]
      : []),
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      authorize: async (credentials, request) => {
        if (!credentials?.email || !credentials?.password) return null;
        const email = credentials.email.trim().toLowerCase();
        // Keyed by address and caller, so a stranger cannot lock someone else out.
        const caller = `${request?.headers?.['x-forwarded-for'] ?? 'local'}:${email}`;
        if (!(await allowRequest('sign-in', caller, 10, 15 * 60 * 1000))) return null;

        const user = await prisma.user.findUnique({ where: { email } });
        if (!user || !user.password || user.deletedAt) return null;
        if (!(await bcrypt.compare(credentials.password, user.password))) return null;

        return { id: user.id, email: user.email, name: user.name, image: user.image };
      },
    }),
  ],
  session: { strategy: 'jwt', maxAge: 7 * 24 * 60 * 60 },
  pages: { signIn: '/auth/signin' },
  callbacks: {
    async signIn({ account, profile }) {
      if (account?.provider !== 'google') return true;
      const google = profile as { email?: string; email_verified?: boolean; name?: string };
      if (!google.email || !google.email_verified) return false;
      const email = google.email.toLowerCase();
      const existing = await prisma.user.findUnique({ where: { email } });
      if (!existing) {
        await prisma.user.create({ data: { email, name: google.name, emailVerified: new Date() } });
      } else if (!existing.emailVerified) {
        // Someone may have registered this address without owning it. Google has now
        // proved who does, so drop the old password and anything it claimed.
        await prisma.$transaction([
          prisma.affiliation.deleteMany({ where: { userId: existing.id } }),
          prisma.user.update({ where: { id: existing.id }, data: { password: null, departmentId: null, emailVerified: new Date() } }),
        ]);
      }
      return true;
    },
    async jwt({ token, account }) {
      // Google's subject is not our user id, so look ours up by address.
      if (account?.provider === 'google' && token.email) {
        const user = await prisma.user.findUnique({ where: { email: token.email.toLowerCase() } });
        if (user) token.sub = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user && token.sub) session.user.id = token.sub;
      return session;
    },
  },
  secret: authSecret(),
};
