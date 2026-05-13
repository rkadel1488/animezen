import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Search, X, Loader2 } from 'lucide-react';
import { searchAnime } from '../api/jikan';
import { AnimeWideCard } from '../components/AnimeCard';
import { AnimeCardSkeleton } from '../components/AnimeCard';

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [inputVal, setInputVal] = useState(searchParams.get('q') ?? '');
  const q = searchParams.get('q') ?? '';

  useEffect(() => {
    setInputVal(q);
  }, [q]);

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['search', q],
    queryFn: () => searchAnime({ q, limit: 24, sfw: true } as any),
    enabled: q.length >= 2,
    staleTime: 3 * 60 * 1000,
  });

  const results = data?.data ?? [];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputVal.trim()) {
      setSearchParams({ q: inputVal.trim() });
    }
  };

  const clearSearch = () => {
    setInputVal('');
    setSearchParams({});
  };

  return (
    <div className="min-h-screen bg-[#0f0f0f] px-4 sm:px-6 lg:px-8 py-8">
      <div className="max-w-4xl mx-auto">
        {/* Search bar */}
        <form onSubmit={handleSearch} className="relative mb-8">
          <div className="flex items-center gap-3 bg-[#1a1a1a] border border-white/10 rounded-2xl px-5 py-4 focus-within:border-[#f47521]/50 transition-colors">
            <Search size={22} className="text-[#f47521] flex-shrink-0" />
            <input
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              placeholder="Search for anime, genres, studios..."
              autoFocus
              className="flex-1 bg-transparent text-white text-lg placeholder-gray-500 outline-none"
            />
            {(isFetching || isLoading) && <Loader2 size={18} className="text-[#f47521] animate-spin flex-shrink-0" />}
            {inputVal && (
              <button type="button" onClick={clearSearch} className="text-gray-500 hover:text-white transition-colors">
                <X size={20} />
              </button>
            )}
          </div>
          <button type="submit" className="hidden" />
        </form>

        {/* Results */}
        {q.length >= 2 ? (
          <>
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-white font-bold text-lg">
                {isLoading ? 'Searching...' : `${results.length} results for "${q}"`}
              </h2>
            </div>

            {isLoading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {Array.from({ length: 12 }).map((_, i) => <AnimeCardSkeleton key={i} />)}
              </div>
            ) : results.length === 0 ? (
              <div className="text-center py-16">
                <Search size={48} className="mx-auto mb-4 text-gray-600" />
                <p className="text-gray-400 text-lg font-medium">No results found</p>
                <p className="text-gray-600 text-sm mt-1">Try different keywords</p>
              </div>
            ) : (
              <div className="space-y-1 divide-y divide-white/5">
                {results.map((a) => (
                  <AnimeWideCard key={a.mal_id} anime={a} />
                ))}
              </div>
            )}
          </>
        ) : (
          <EmptySearch />
        )}
      </div>
    </div>
  );
}

function EmptySearch() {
  return (
    <div className="text-center py-16">
      <div className="w-24 h-24 rounded-full bg-[#f47521]/10 border border-[#f47521]/20 flex items-center justify-center mx-auto mb-6">
        <Search size={40} className="text-[#f47521]" />
      </div>
      <h3 className="text-white text-xl font-bold mb-2">Find your next favorite anime</h3>
      <p className="text-gray-400">Search by title, genre, or studio name</p>

      <div className="mt-8 flex flex-wrap gap-2 justify-center">
        {['Naruto', 'One Piece', 'Attack on Titan', 'Demon Slayer', 'Jujutsu Kaisen', 'Death Note'].map((s) => (
          <a
            key={s}
            href={`/search?q=${encodeURIComponent(s)}`}
            className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full text-sm text-gray-300 hover:text-white transition-all"
          >
            {s}
          </a>
        ))}
      </div>
    </div>
  );
}
