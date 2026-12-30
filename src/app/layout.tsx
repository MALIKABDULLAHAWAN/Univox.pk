import type { Metadata } from 'next';
import { Bricolage_Grotesque, Figtree } from 'next/font/google';
import TopBar from '@/components/layout/TopBar';
import BottomNav from '@/components/layout/BottomNav';
import Footer from '@/components/layout/Footer';
import { siteUrl } from '@/lib/site';
import './globals.css';

const body = Figtree({ subsets: ['latin'], variable: '--font-body' });
const display = Bricolage_Grotesque({ subsets: ['latin'], variable: '--font-display' });

const description = 'University fees, courses and reviews from verified students in Pakistan.';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: 'UniVox PK',
  description,
  // What WhatsApp and others show under a shared link.
  openGraph: { siteName: 'UniVox PK', type: 'website', title: 'UniVox PK', description },
};

// Runs before paint so a chosen theme never flashes the other one.
const applyTheme = `try{var t=localStorage.getItem('theme');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${body.variable} ${display.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: applyTheme }} />
      </head>
      <body className="bg-background text-text font-sans antialiased pb-24 md:pb-0">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-full focus:bg-primary focus:px-4 focus:py-3 focus:text-sm focus:font-bold focus:text-on-primary">
          Skip to content
        </a>
        <TopBar />
        <main id="main" tabIndex={-1} className="focus:outline-none">{children}</main>
        <Footer />
        <BottomNav />
      </body>
    </html>
  );
}
