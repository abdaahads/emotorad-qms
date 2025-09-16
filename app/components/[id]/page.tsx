"use client";
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

/**
 * Edit component page.  Loads the component details from the API
 * on mount and allows updating or deleting the record.  Client
 * hydration is used to handle form state and submission.
 */
export default function EditComponentPage({ params }: { params: { id: string } }) {
  const id = params.id;
  const [loading, setLoading] = useState(true);
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [cost, setCost] = useState('');
  const [specs, setSpecs] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();

  useEffect(() => {
    async function fetchComponent() {
      const res = await fetch(`/api/components/${id}`);
      if (res.ok) {
        const data = await res.json();
        setCode(data.code);
        setName(data.name);
        setCost(data.cost.toString());
        setSpecs(data.specs ? JSON.stringify(data.specs, null, 2) : '');
      } else {
        setError('Failed to load component');
      }
      setLoading(false);
    }
    fetchComponent();
  }, [id]);

  async function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    let parsedSpecs: any = null;
    if (specs.trim()) {
      try {
        parsedSpecs = JSON.parse(specs);
      } catch (err) {
        setError('Specs must be valid JSON');
        return;
      }
    }
    const res = await fetch(`/api/components/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, name, cost: parseFloat(cost), specs: parsedSpecs }),
    });
    if (res.ok) {
      router.push('/components');
    } else {
      const data = await res.json();
      setError(data.error || 'Failed to update component');
    }
  }

  async function handleDelete() {
    if (!confirm('Are you sure you want to delete this component?')) return;
    const res = await fetch(`/api/components/${id}`, { method: 'DELETE' });
    if (res.ok) {
      router.push('/components');
    } else {
      const data = await res.json();
      setError(data.error || 'Failed to delete component');
    }
  }

  if (loading) {
    return <div className="p-4">Loading...</div>;
  }
  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Edit Component</h1>
      {error && <p className="text-red-500 mb-2">{error}</p>}
      <form onSubmit={handleSave} className="bg-white p-4 rounded shadow max-w-md mb-4">
        <label className="block mb-2">
          <span>Code</span>
          <input
            className="mt-1 block w-full border rounded p-2"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            required
          />
        </label>
        <label className="block mb-2">
          <span>Name</span>
          <input
            className="mt-1 block w-full border rounded p-2"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </label>
        <label className="block mb-2">
          <span>Cost</span>
          <input
            type="number"
            step="0.01"
            className="mt-1 block w-full border rounded p-2"
            value={cost}
            onChange={(e) => setCost(e.target.value)}
            required
          />
        </label>
        <label className="block mb-4">
          <span>Specs (JSON)</span>
          <textarea
            className="mt-1 block w-full border rounded p-2 h-24"
            value={specs}
            onChange={(e) => setSpecs(e.target.value)}
          />
        </label>
        <button
          type="submit"
          className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded mr-2"
        >
          Save
        </button>
        <button
          type="button"
          onClick={handleDelete}
          className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded"
        >
          Delete
        </button>
      </form>
    </div>
  );
}