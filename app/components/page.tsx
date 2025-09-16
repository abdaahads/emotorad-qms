import { prisma } from '@/lib/prisma';
import Link from 'next/link';

/**
 * List all components in the system.  Components are fetched on the
 * server to avoid unnecessary client‑side requests.  A link is
 * provided to create a new component and to edit existing ones.
 */
export default async function ComponentsPage() {
  const components = await prisma.component.findMany();
  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Components</h1>
      <Link
        href="/components/new"
        className="mb-4 inline-block bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded"
      >
        Add Component
      </Link>
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white shadow rounded">
          <thead>
            <tr>
              <th className="p-2 text-left border-b">Code</th>
              <th className="p-2 text-left border-b">Name</th>
              <th className="p-2 text-left border-b">Cost</th>
              <th className="p-2 text-left border-b">Actions</th>
            </tr>
          </thead>
          <tbody>
            {components.map((c) => (
              <tr key={c.id} className="border-b hover:bg-gray-50">
                <td className="p-2">{c.code}</td>
                <td className="p-2">{c.name}</td>
                <td className="p-2">{c.cost.toFixed(2)}</td>
                <td className="p-2">
                  <Link href={`/components/${c.id}`} className="text-blue-600 hover:underline">
                    Edit
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}