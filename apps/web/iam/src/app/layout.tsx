import { AppDocument } from '@ta/shell/app-document';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './globals.css';

export const metadata: Metadata = {
  title: 'TA Evidence — Account',
  description: 'Register, sign in, and manage API access for TA Evidence.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return <AppDocument>{children}</AppDocument>;
}
