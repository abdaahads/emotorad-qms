import type { Metadata } from 'next';
import { Providers } from './providers';
import './globals.css';

export const metadata: Metadata = {
  title: 'Quotation Management System',
  description: 'Manage quotations, components, clients and templates with tiered pricing and multi-currency support.',
};

/**
 * Root layout for the application.  All pages are rendered inside
 * this layout which applies global styles and the session provider.
 */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}