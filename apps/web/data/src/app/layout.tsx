import { getAuthBaseUrl } from '@ta/auth/next';
import { Header } from '@ta/ui/header';
import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import type { ReactNode } from 'react';
import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'TA Evidence — Data',
  description: 'Upload and manage Q10 and other evidence data.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  const authBase = getAuthBaseUrl();

  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <Header
          signInPath={`${authBase}/login`}
          signUpPath={`${authBase}/signup`}
          signOutRedirect={`${authBase}/login`}
        />
        {children}
      </body>
    </html>
  );
}