"use client";
import { useState } from 'react';
import { useRouter } from 'next/navigation';

/**
 * Form for creating a new component.  Sends a POST request to the
 * components API route and redirects back to the list on success.
 */
export default function NewComponentPage() {
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [cost, setCost] = useState('');
  const [specs, setSpecs] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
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
    const res = await fetch('/api/components', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, name, cost: parseFloat(cost), specs: parsedSpecs }),
    });
    if (res.ok) {
      router.push('/components');
    } else {
      const data = await res.json();
      setError(data.error || 'Failed to create component');
    }
  }

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">New Component</h1>
      {error && <p className="text-red-500 mb-2">{error}</p>}
      <form onSubmit={handleSubmit} className="bg-white p-4 rounded shadow max-w-md">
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
            placeholder="{\"key\": \"value\"}"
          />
        </label>
        <button
          type="submit"
          className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded"
        >
          Save
        </button>
      </form>
    </div>
  );
}