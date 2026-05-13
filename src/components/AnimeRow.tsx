import { useRef } from 'react';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Anime } from '../types/anime';
import AnimeCard, { AnimeCardSkeleton } from './AnimeCard';

interface AnimeRowProps {
  title: string;
  anime: Anime[];
  loading?: boolean;
  viewAllHref?: string;
  showRank?: boolean;
  showGenres?: boolean;
  cardSize?: 'sm' | 'md' | 'lg';
}

export default function AnimeRow({
  title,
  anime,
  loading = false,
  viewAllHref,
  showRank = false,
  showGenres = false,
  cardSize = 'md',
}: AnimeRowProps) {
  const rowRef = useRef<HTMLDivElement>(null);

  const scroll = (dir: 'left' | 'right') => {
    if (!rowRef.current) return;
    const amount = rowRef.current.clientWidth * 0.75;
    rowRef.current.scrollBy({ left: dir === 'left' ? -amount : amount, behavior: 'smooth' });
  };

  return (
    <section className="py-6">
      {/* Header */}
      <div className="flex items-center justify-between px-4 sm:px-6 lg:px-8 mb-4">
        <h2 className="text-white text-xl font-bold flex items-center gap-3">
          <span className="w-1 h-6 bg-[#f47521] rounded-full inline-block" />
          {title}
        </h2>
        {viewAllHref && (
          <Link
            to={viewAllHref}
            className="flex items-center gap-1 text-sm text-[#f47521] hover:text-orange-400 font-medium transition-colors"
          >
            View all <ArrowRight size={16} />
          </Link>
        )}
      </div>

      {/* Carousel container */}
      <div className="relative group/row">
        {/* Left arrow */}
        <button
          onClick={() => scroll('left')}
          className="absolute left-2 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-black/80 border border-white/10 text-white flex items-center justify-center opacity-0 group-hover/row:opacity-100 hover:bg-[#f47521] hover:border-[#f47521] transition-all duration-200 shadow-lg"
        >
          <ChevronLeft size={20} />
        </button>

        {/* Scrollable row */}
        <div
          ref={rowRef}
          className="flex gap-3 overflow-x-auto no-scrollbar px-4 sm:px-6 lg:px-8 pb-2"
        >
          {loading
            ? Array.from({ length: 8 }).map((_, i) => (
                <AnimeCardSkeleton key={i} size={cardSize} />
              ))
            : anime.map((a, i) => (
                <AnimeCard
                  key={a.mal_id}
                  anime={a}
                  size={cardSize}
                  showGenres={showGenres}
                  rank={showRank ? i + 1 : undefined}
                />
              ))}
        </div>

        {/* Right arrow */}
        <button
          onClick={() => scroll('right')}
          className="absolute right-2 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-black/80 border border-white/10 text-white flex items-center justify-center opacity-0 group-hover/row:opacity-100 hover:bg-[#f47521] hover:border-[#f47521] transition-all duration-200 shadow-lg"
        >
          <ChevronRight size={20} />
        </button>
      </div>
    </section>
  );
}
