import { AppDocument } from '@ta/shell/app-document';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './globals.css';

export const metadata: Metadata = {
  title: 'TA Evidence',
  description: 'Open-source economic research and evidence from financial markets.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return <AppDocument>{children}</AppDocument>;
}
