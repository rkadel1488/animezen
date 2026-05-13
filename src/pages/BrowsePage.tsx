import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useInfiniteQuery } from '@tanstack/react-query';
import { Filter, SlidersHorizontal, X } from 'lucide-react';
import { searchAnime, getTopAnime, getSeasonalAnime } from '../api/jikan';
import AnimeCard, { AnimeCardSkeleton } from '../components/AnimeCard';
import type { AnimeType, AnimeStatus } from '../types/anime';

const TYPES: { value: AnimeType | ''; label: string }[] = [
  { value: '', label: 'All Types' },
  { value: 'tv', label: 'TV Series' },
  { value: 'movie', label: 'Movies' },
  { value: 'ova', label: 'OVA' },
  { value: 'ona', label: 'ONA' },
  { value: 'special', label: 'Specials' },
];

const STATUSES: { value: AnimeStatus | ''; label: string }[] = [
  { value: '', label: 'All Status' },
  { value: 'airing', label: 'Airing' },
  { value: 'complete', label: 'Completed' },
  { value: 'upcoming', label: 'Upcoming' },
];

const ORDER_BY = [
  { value: 'score', label: 'Score' },
  { value: 'popularity', label: 'Popularity' },
  { value: 'episodes', label: 'Episodes' },
  { value: 'start_date', label: 'Start Date' },
  { value: 'members', label: 'Members' },
  { value: 'rank', label: 'Rank' },
];

const FEATURED_GENRES = [
  { id: 1, name: 'Action' },
  { id: 2, name: 'Adventure' },
  { id: 4, name: 'Comedy' },
  { id: 8, name: 'Drama' },
  { id: 10, name: 'Fantasy' },
  { id: 7, name: 'Mystery' },
  { id: 22, name: 'Romance' },
  { id: 24, name: 'Sci-Fi' },
  { id: 37, name: 'Supernatural' },
  { id: 27, name: 'Shounen' },
];

export default function BrowsePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [showFilters, setShowFilters] = useState(false);

  const filter = searchParams.get('filter') || '';
  const status = (searchParams.get('status') || '') as AnimeStatus | '';
  const type = (searchParams.get('type') || '') as AnimeType | '';
  const genre = searchParams.get('genre') || '';
  const orderBy = searchParams.get('order_by') || 'score';
  const sort = (searchParams.get('sort') || 'desc') as 'asc' | 'desc';

  const setParam = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams);
    if (value) params.set(key, value);
    else params.delete(key);
    setSearchParams(params);
  };

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading } = useInfiniteQuery({
    queryKey: ['browse', filter, status, type, genre, orderBy, sort],
    queryFn: async ({ pageParam = 1 }) => {
      if (filter === 'seasonal') return getSeasonalAnime(pageParam);
      if (filter && !status && !type && !genre) {
        return getTopAnime(filter as any, pageParam, 24);
      }
      return searchAnime({
        type: type || undefined,
        status: status || undefined,
        genres: genre || undefined,
        order_by: orderBy,
        sort,
        page: pageParam,
        limit: 24,
        ...(filter === 'airing' ? { status: 'airing' } : {}),
      });
    },
    initialPageParam: 1,
    getNextPageParam: (last) =>
      last.pagination?.has_next_page ? (last.pagination.current_page ?? 1) + 1 : undefined,
    staleTime: 5 * 60 * 1000,
  });

  const allAnime = data?.pages.flatMap((p) => p.data) ?? [];

  const genreName = FEATURED_GENRES.find((g) => g.id.toString() === genre)?.name;
  const pageTitle = genreName
    ? `${genreName} Anime`
    : filter === 'bypopularity' ? 'Most Popular'
    : filter === 'airing' ? 'Currently Airing'
    : filter === 'favorite' ? 'All-Time Favorites'
    : filter === 'seasonal' ? 'This Season'
    : type === 'movie' ? 'Anime Movies'
    : 'Browse Anime';

  const activeFiltersCount = [type, status, genre].filter(Boolean).length;

  return (
    <div className="min-h-screen bg-[#0f0f0f] px-4 sm:px-6 lg:px-8 py-6">
      <div className="max-w-[1400px] mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-white text-2xl sm:text-3xl font-black">{pageTitle}</h1>
            {allAnime.length > 0 && (
              <p className="text-gray-500 text-sm mt-1">
                Showing {allAnime.length}+ results
              </p>
            )}
          </div>

          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium transition-all ${
              showFilters || activeFiltersCount > 0
                ? 'bg-[#f47521]/10 border-[#f47521]/30 text-[#f47521]'
                : 'bg-white/5 border-white/10 text-gray-300 hover:border-white/20'
            }`}
          >
            <SlidersHorizontal size={16} />
            Filters
            {activeFiltersCount > 0 && (
              <span className="bg-[#f47521] text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
                {activeFiltersCount}
              </span>
            )}
          </button>
        </div>

        {/* Filter panel */}
        {showFilters && (
          <div className="bg-white/5 border border-white/10 rounded-2xl p-5 mb-6 fade-in">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Type */}
              <div>
                <label className="text-gray-400 text-xs font-semibold uppercase tracking-wide mb-2 block">Type</label>
                <div className="flex flex-wrap gap-2">
                  {TYPES.map((t) => (
                    <button
                      key={t.value}
                      onClick={() => setParam('type', t.value)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                        type === t.value
                          ? 'bg-[#f47521] text-white'
                          : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Status */}
              <div>
                <label className="text-gray-400 text-xs font-semibold uppercase tracking-wide mb-2 block">Status</label>
                <div className="flex flex-wrap gap-2">
                  {STATUSES.map((s) => (
                    <button
                      key={s.value}
                      onClick={() => setParam('status', s.value)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                        status === s.value
                          ? 'bg-[#f47521] text-white'
                          : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Order by */}
              <div>
                <label className="text-gray-400 text-xs font-semibold uppercase tracking-wide mb-2 block">Sort by</label>
                <div className="flex flex-wrap gap-2">
                  {ORDER_BY.map((o) => (
                    <button
                      key={o.value}
                      onClick={() => setParam('order_by', o.value)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                        orderBy === o.value
                          ? 'bg-[#f47521] text-white'
                          : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      {o.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Genres */}
              <div>
                <label className="text-gray-400 text-xs font-semibold uppercase tracking-wide mb-2 block">Genre</label>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setParam('genre', '')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                      !genre ? 'bg-[#f47521] text-white' : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    All
                  </button>
                  {FEATURED_GENRES.map((g) => (
                    <button
                      key={g.id}
                      onClick={() => setParam('genre', g.id.toString())}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                        genre === g.id.toString()
                          ? 'bg-[#f47521] text-white'
                          : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      {g.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Clear filters */}
            {activeFiltersCount > 0 && (
              <button
                onClick={() => { setSearchParams({}); }}
                className="mt-4 flex items-center gap-1.5 text-sm text-red-400 hover:text-red-300 transition-colors"
              >
                <X size={14} />
                Clear all filters
              </button>
            )}
          </div>
        )}

        {/* Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {isLoading
            ? Array.from({ length: 24 }).map((_, i) => <AnimeCardSkeleton key={i} size="md" />)
            : allAnime.map((a) => <AnimeCard key={a.mal_id} anime={a} size="md" showGenres />)}
        </div>

        {allAnime.length === 0 && !isLoading && (
          <div className="text-center py-24">
            <Filter size={48} className="mx-auto mb-4 text-gray-600" />
            <p className="text-gray-400 text-lg font-medium">No anime found</p>
            <p className="text-gray-600 text-sm mt-1">Try adjusting your filters</p>
          </div>
        )}

        {/* Load more */}
        {hasNextPage && (
          <div className="flex justify-center mt-10">
            <button
              onClick={() => fetchNextPage()}
              disabled={isFetchingNextPage}
              className="px-10 py-3 bg-[#f47521] hover:bg-[#d4621a] disabled:opacity-50 text-white font-bold rounded-full transition-all hover:scale-105 hover:shadow-lg hover:shadow-orange-500/30"
            >
              {isFetchingNextPage ? 'Loading...' : 'Load More'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
