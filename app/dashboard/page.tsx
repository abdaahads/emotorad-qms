import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

/**
 * Dashboard page showing summary statistics.  Users must be
 * authenticated; otherwise they are redirected to the login page.
 */
export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session) {
    redirect('/login');
  }
  const [quotationsCount, componentsCount, clientsCount, revenueAgg] =
    await Promise.all([
      prisma.quotation.count(),
      prisma.component.count(),
      prisma.client.count(),
      prisma.quotation.aggregate({
        _sum: { total: true },
        where: { status: 'ACCEPTED' },
      }),
    ]);
  const revenue = revenueAgg._sum.total ?? 0;
  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded shadow">
          <p className="text-gray-600">Total Quotations</p>
          <p className="text-2xl font-bold">{quotationsCount}</p>
        </div>
        <div className="bg-white p-4 rounded shadow">
          <p className="text-gray-600">Components</p>
          <p className="text-2xl font-bold">{componentsCount}</p>
        </div>
        <div className="bg-white p-4 rounded shadow">
          <p className="text-gray-600">Clients</p>
          <p className="text-2xl font-bold">{clientsCount}</p>
        </div>
        <div className="bg-white p-4 rounded shadow">
          <p className="text-gray-600">Revenue (Accepted)</p>
          <p className="text-2xl font-bold">{revenue.toFixed(2)}</p>
        </div>
      </div>
    </div>
  );
}