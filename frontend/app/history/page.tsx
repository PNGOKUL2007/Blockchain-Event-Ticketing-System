
'use client';
import React, { useEffect, useState } from 'react';

interface HistoryItem {
  id: number;
  title: string;
  date: string;
  details: string;
}

const fetchHistory = async (): Promise<HistoryItem[]> => {
  const res = await fetch('/api/history');
  if (!res.ok) throw new Error('Failed to fetch history');
  return res.json();
};

export default function HistoryPage() {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<'date' | 'title'>('date');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchHistory()
      .then(setHistory)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const filtered = history
    .filter((item) =>
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      item.details.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => {
      if (sort === 'date') {
        return new Date(b.date).getTime() - new Date(a.date).getTime();
      } else {
        return a.title.localeCompare(b.title);
      }
    });

  return (
    <div className="max-w-3xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">History</h1>
      <div className="flex gap-4 mb-4">
        <input
          className="border px-3 py-2 rounded w-full"
          placeholder="Search history..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="border px-2 py-2 rounded"
          value={sort}
          onChange={(e) => setSort(e.target.value as 'date' | 'title')}
        >
          <option value="date">Sort by Date</option>
          <option value="title">Sort by Title</option>
        </select>
      </div>
      {loading ? (
        <div>Loading...</div>
      ) : error ? (
        <div className="text-red-500">{error}</div>
      ) : filtered.length === 0 ? (
        <div>No history found.</div>
      ) : (
        <ul className="space-y-4">
          {filtered.map((item) => (
            <li key={item.id} className="border rounded p-4 shadow hover:bg-gray-50 transition">
              <div className="flex justify-between items-center mb-2">
                <span className="font-semibold text-lg">{item.title}</span>
                <span className="text-gray-500 text-sm">{new Date(item.date).toLocaleString()}</span>
              </div>
              <div className="text-gray-700">{item.details}</div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
