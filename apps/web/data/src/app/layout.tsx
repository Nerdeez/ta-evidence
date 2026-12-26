import { AppDocument } from '@ta/shell/app-document';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './globals.css';

export const metadata: Metadata = {
  title: 'TA Evidence — Data',
  description: 'Upload and manage Q10 and other evidence data.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return <AppDocument>{children}</AppDocument>;
}
