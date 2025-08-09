import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { Suspense } from 'react';
import { TooltipProvider } from '@/components/ui/tooltip';
import { Toaster } from '@/components/ui/toaster';
import { QueryProvider } from '@/lib/query-provider';
import { GlobalErrorBoundary } from '@/components/error/GlobalErrorBoundary';
import { CommandPalette } from '@/components/command/CommandPalette';
import '@/globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'm1 - AI-Powered Corporate Finance OS',
  description: 'Enterprise treasury management platform with AI-powered insights, real-time cash flow monitoring, and comprehensive financial operations.',
  keywords: ['corporate finance', 'treasury management', 'cash flow', 'financial operations', 'enterprise software'],
  authors: [{ name: 'm1 Finance' }],
  openGraph: {
    title: 'm1 - AI-Powered Corporate Finance OS',
    description: 'Enterprise treasury management platform with AI-powered insights',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <GlobalErrorBoundary>
          <QueryProvider>
            <TooltipProvider>
              <Suspense fallback={
                <div className="flex items-center justify-center min-h-screen">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                </div>
              }>
                {children}
              </Suspense>
              <CommandPalette />
              <Toaster />
            </TooltipProvider>
          </QueryProvider>
        </GlobalErrorBoundary>
      </body>
    </html>
  );
}