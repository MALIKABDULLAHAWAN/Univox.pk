import type { Metadata } from 'next';
import { Inter, Instrument_Serif } from 'next/font/google';
import TopBar from '@/components/layout/TopBar';
import BottomNav from '@/components/layout/BottomNav';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const instrumentSerif = Instrument_Serif({ 
  subsets: ['latin'], 
  weight: ['400'], 
  variable: '--font-instrument-serif' 
});

export const metadata: Metadata = {
  title: 'UniVox PK',
  description: 'Verified student reviews and budget-adjusted university rankings for Pakistan.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${instrumentSerif.variable}`}>
      <body className="bg-background text-text font-sans antialiased pb-16 md:pb-0">
        <TopBar />
        {children}
        <BottomNav />
      </body>
    </html>
  );
}
