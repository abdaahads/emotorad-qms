import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';

/**
 * Default page.  Immediately redirects users based on authentication
 * status: unauthenticated users are sent to the login page, whereas
 * authenticated users are sent to the dashboard.
 */
export default async function Home() {
  const session = await getServerSession(authOptions);
  if (!session) {
    redirect('/login');
  }
  redirect('/dashboard');
}