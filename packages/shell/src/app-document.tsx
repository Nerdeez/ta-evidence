import { Geist, Geist_Mono } from 'next/font/google';
import type { ReactNode } from 'react';
import { Header, type HeaderProps } from './header/header.js';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

type AppDocumentProps = {
  children: ReactNode;
  headerProps?: HeaderProps;
};

export function AppDocument({ children, headerProps }: AppDocumentProps) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <Header {...headerProps} />
        {children}
      </body>
    </html>
  );
}
