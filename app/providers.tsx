"use client";

import { SessionProvider } from 'next-auth/react';

/**
 * Wrap the application with the NextAuth SessionProvider.  This allows
 * client components to call `useSession` and access the logged in user.
 */
export function Providers({ children }: { children: React.ReactNode }) {
  return <SessionProvider>{children}</SessionProvider>;
}