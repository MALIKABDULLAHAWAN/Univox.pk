'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function Search() {
  const [query, setQuery] = useState('');
  const router = useRouter();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/universities?q=${encodeURIComponent(query)}`);
    }
  };

  return (
    <form onSubmit={handleSearch} className="w-full max-w-2xl">
      <div className="relative">
        <input
          type="text"
          aria-label="Search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search universities, departments, or courses..."
          className="w-full h-12 px-4 rounded-full border border-border bg-surface focus:outline-none focus:ring-2 focus:ring-primary transition-shadow"
        />
        <button 
          type="submit"
          className="absolute right-2 top-1 bottom-1 px-6 bg-primary text-white rounded-full font-medium hover:bg-primary/90 transition-colors"
        >
          Search
        </button>
      </div>
    </form>
  );
}
