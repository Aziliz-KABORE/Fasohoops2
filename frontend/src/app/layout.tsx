import type { Metadata } from 'next';
import Script from 'next/script';
import { AppProviders } from './providers';
import '../index.css';

export const metadata: Metadata = {
  title: 'FasoHoops.BF — Basketball Burkinabè',
  description:
    'Plateforme nationale de détection et de recrutement du basketball burkinabè (FEBBA).',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr">
      <body className="bg-surface-light text-brand-navy antialiased dark:bg-surface-dark dark:text-slate-100">
        <Script src="/theme-init.js" strategy="beforeInteractive" />
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
