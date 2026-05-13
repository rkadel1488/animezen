import { Link } from 'react-router-dom';
import { Star, Play, Clock, Tv } from 'lucide-react';
import type { Anime } from '../types/anime';
import { formatScore, formatNumber, getGenreColor } from '../utils/helpers';

interface AnimeCardProps {
  anime: Anime;
  size?: 'sm' | 'md' | 'lg';
  showGenres?: boolean;
  rank?: number;
}

export default function AnimeCard({ anime, size = 'md', showGenres = false, rank }: AnimeCardProps) {
  const imageUrl = anime.images.webp?.large_image_url || anime.images.jpg.large_image_url || anime.images.jpg.image_url;
  const title = anime.title_english || anime.title;

  const cardClass = {
    sm: 'w-36',
    md: 'w-44',
    lg: 'w-52',
  }[size];

  const imgClass = {
    sm: 'h-52',
    md: 'h-64',
    lg: 'h-72',
  }[size];

  return (
    <Link to={`/anime/${anime.mal_id}`} className={`${cardClass} flex-shrink-0 group block`}>
      <div className="relative overflow-hidden rounded-xl bg-[#1e1e1e]">
        {/* Rank badge */}
        {rank && (
          <div className="absolute top-2 left-2 z-10 bg-[#f47521] text-white text-xs font-black px-2 py-0.5 rounded-md">
            #{rank}
          </div>
        )}

        {/* Status badge */}
        {anime.airing && (
          <div className="absolute top-2 right-2 z-10 flex items-center gap-1 bg-green-500/90 backdrop-blur-sm text-white text-xs font-semibold px-2 py-0.5 rounded-md">
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
            AIRING
          </div>
        )}

        {/* Thumbnail */}
        <div className={`${imgClass} relative overflow-hidden`}>
          <img
            src={imageUrl}
            alt={title}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            onError={(e) => {
              (e.target as HTMLImageElement).src = 'https://placehold.co/300x450/1e1e1e/666?text=No+Image';
            }}
          />

          {/* Hover overlay */}
          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
            <div className="w-12 h-12 rounded-full bg-[#f47521] flex items-center justify-center transform scale-75 group-hover:scale-100 transition-transform duration-300">
              <Play size={20} fill="white" className="text-white ml-1" />
            </div>
          </div>

          {/* Bottom gradient */}
          <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-[#1e1e1e] to-transparent" />

          {/* Score */}
          {anime.score && (
            <div className="absolute bottom-2 left-2 flex items-center gap-1">
              <Star size={11} fill="#f47521" className="text-[#f47521]" />
              <span className="text-xs font-bold text-white">{formatScore(anime.score)}</span>
            </div>
          )}

          {/* Type badge */}
          <div className="absolute bottom-2 right-2 bg-black/60 backdrop-blur-sm text-gray-300 text-xs px-1.5 py-0.5 rounded">
            {anime.type || 'TV'}
          </div>
        </div>

        {/* Info */}
        <div className="p-2.5">
          <h3 className="text-white text-sm font-semibold leading-tight line-clamp-2 group-hover:text-[#f47521] transition-colors">
            {title}
          </h3>

          <div className="mt-1.5 flex items-center gap-2 text-xs text-gray-400">
            {anime.episodes && (
              <span className="flex items-center gap-1">
                <Tv size={10} />
                {anime.episodes} ep
              </span>
            )}
            {anime.duration && anime.duration !== 'Unknown' && (
              <span className="flex items-center gap-1 truncate">
                <Clock size={10} />
                {anime.duration.split(' per')[0]}
              </span>
            )}
          </div>

          {showGenres && anime.genres.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1">
              {anime.genres.slice(0, 2).map((g) => (
                <span
                  key={g.mal_id}
                  className={`text-xs px-1.5 py-0.5 rounded border ${getGenreColor(g.name)}`}
                >
                  {g.name}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}

// Skeleton loader
export function AnimeCardSkeleton({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const cardClass = { sm: 'w-36', md: 'w-44', lg: 'w-52' }[size];
  const imgClass = { sm: 'h-52', md: 'h-64', lg: 'h-72' }[size];

  return (
    <div className={`${cardClass} flex-shrink-0`}>
      <div className={`${imgClass} skeleton rounded-xl`} />
      <div className="mt-2 space-y-1.5 px-0.5">
        <div className="skeleton h-3.5 rounded w-full" />
        <div className="skeleton h-3 rounded w-2/3" />
      </div>
    </div>
  );
}

// Wide card for search results
interface AnimeWideCardProps {
  anime: Anime;
}

export function AnimeWideCard({ anime }: AnimeWideCardProps) {
  const imageUrl = anime.images.jpg.image_url;
  const title = anime.title_english || anime.title;

  return (
    <Link to={`/anime/${anime.mal_id}`} className="flex gap-4 p-3 rounded-xl hover:bg-white/5 transition-colors group">
      <div className="w-16 h-24 flex-shrink-0 overflow-hidden rounded-lg">
        <img
          src={imageUrl}
          alt={title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
        />
      </div>
      <div className="flex-1 min-w-0 py-1">
        <h3 className="text-white font-semibold text-sm leading-snug group-hover:text-[#f47521] transition-colors line-clamp-2">
          {title}
        </h3>
        <div className="mt-1 flex items-center gap-3 text-xs text-gray-400">
          <span>{anime.type}</span>
          {anime.score && (
            <span className="flex items-center gap-1">
              <Star size={10} fill="#f47521" className="text-[#f47521]" />
              {formatScore(anime.score)}
            </span>
          )}
          {anime.year && <span>{anime.year}</span>}
        </div>
        {anime.genres.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1">
            {anime.genres.slice(0, 3).map((g) => (
              <span key={g.mal_id} className={`text-xs px-1.5 py-0.5 rounded border ${getGenreColor(g.name)}`}>
                {g.name}
              </span>
            ))}
          </div>
        )}
        <p className="mt-1.5 text-xs text-gray-500 line-clamp-2">{anime.synopsis}</p>
        <div className="mt-1 text-xs text-gray-500">
          {formatNumber(anime.members ?? 0)} members
        </div>
      </div>
    </Link>
  );
}
