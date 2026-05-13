import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Play, Info, Star, Clock, Tv, ChevronLeft, ChevronRight } from 'lucide-react';
import type { Anime } from '../types/anime';
import { formatScore, getGenreColor } from '../utils/helpers';

interface HeroBannerProps {
  anime: Anime[];
  loading?: boolean;
}

export default function HeroBanner({ anime, loading = false }: HeroBannerProps) {
  const [current, setCurrent] = useState(0);
  const [transitioning, setTransitioning] = useState(false);

  const featured = anime.slice(0, 6);

  useEffect(() => {
    if (featured.length <= 1) return;
    const timer = setInterval(() => changeTo((current + 1) % featured.length), 7000);
    return () => clearInterval(timer);
  }, [current, featured.length]);

  const changeTo = (idx: number) => {
    if (transitioning || idx === current) return;
    setTransitioning(true);
    setTimeout(() => {
      setCurrent(idx);
      setTransitioning(false);
    }, 300);
  };

  if (loading) {
    return (
      <div className="relative h-[82vh] min-h-[500px] bg-[#1a1a1a] overflow-hidden">
        <div className="skeleton absolute inset-0" />
        <div className="absolute bottom-20 left-8 sm:left-16 space-y-4">
          <div className="skeleton h-10 w-72 rounded-lg" />
          <div className="skeleton h-4 w-96 rounded" />
          <div className="skeleton h-4 w-80 rounded" />
          <div className="flex gap-3 mt-4">
            <div className="skeleton h-12 w-36 rounded-full" />
            <div className="skeleton h-12 w-32 rounded-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!featured.length) return null;

  const item = featured[current];
  const imageUrl = item.images.jpg.large_image_url;
  const title = item.title_english || item.title;

  return (
    <div className="relative h-[82vh] min-h-[500px] overflow-hidden">
      {/* Background image */}
      <div
        className={`absolute inset-0 transition-opacity duration-500 ${transitioning ? 'opacity-0' : 'opacity-100'}`}
      >
        <img
          src={imageUrl}
          alt={title}
          className="w-full h-full object-cover object-center"
        />
      </div>

      {/* Overlays */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/50 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0f0f0f] via-transparent to-black/30" />

      {/* Content */}
      <div
        className={`absolute inset-0 flex flex-col justify-end pb-24 px-6 sm:px-12 lg:px-16 transition-all duration-500 ${
          transitioning ? 'opacity-0 translate-y-4' : 'opacity-100 translate-y-0'
        }`}
      >
        <div className="max-w-2xl">
          {/* Tags */}
          <div className="flex flex-wrap items-center gap-2 mb-3">
            {item.airing && (
              <span className="flex items-center gap-1.5 bg-green-500 text-white text-xs font-bold px-3 py-1 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                NOW AIRING
              </span>
            )}
            {item.genres.slice(0, 3).map((g) => (
              <span key={g.mal_id} className={`text-xs px-2.5 py-1 rounded-full border font-medium ${getGenreColor(g.name)}`}>
                {g.name}
              </span>
            ))}
          </div>

          {/* Title */}
          <h1 className="text-white text-4xl sm:text-5xl lg:text-6xl font-black leading-none mb-3 drop-shadow-2xl">
            {title}
          </h1>

          {/* Meta */}
          <div className="flex flex-wrap items-center gap-4 text-sm text-gray-300 mb-4">
            {item.score && (
              <span className="flex items-center gap-1.5">
                <Star size={16} fill="#f47521" className="text-[#f47521]" />
                <span className="font-bold text-white">{formatScore(item.score)}</span>
                <span className="text-gray-400">/ 10</span>
              </span>
            )}
            {item.type && (
              <span className="flex items-center gap-1.5">
                <Tv size={14} className="text-[#f47521]" />
                {item.type}
              </span>
            )}
            {item.episodes && (
              <span className="flex items-center gap-1.5">
                <Clock size={14} className="text-[#f47521]" />
                {item.episodes} Episodes
              </span>
            )}
            {item.year && <span className="text-gray-400">{item.year}</span>}
          </div>

          {/* Synopsis */}
          {item.synopsis && (
            <p className="text-gray-300 text-sm sm:text-base leading-relaxed line-clamp-3 mb-6 max-w-xl">
              {item.synopsis}
            </p>
          )}

          {/* CTA Buttons */}
          <div className="flex flex-wrap gap-3">
            <Link
              to={`/watch/${item.mal_id}?ep=1`}
              className="flex items-center gap-2 bg-[#f47521] hover:bg-[#d4621a] text-white font-bold px-8 py-3.5 rounded-full transition-all duration-200 hover:scale-105 hover:shadow-lg hover:shadow-orange-500/30"
            >
              <Play size={18} fill="white" />
              Watch Now
            </Link>
            <Link
              to={`/anime/${item.mal_id}`}
              className="flex items-center gap-2 bg-white/10 hover:bg-white/20 backdrop-blur-sm text-white font-semibold px-8 py-3.5 rounded-full border border-white/20 transition-all duration-200"
            >
              <Info size={18} />
              More Info
            </Link>
          </div>
        </div>
      </div>

      {/* Slide nav arrows */}
      {featured.length > 1 && (
        <>
          <button
            onClick={() => changeTo((current - 1 + featured.length) % featured.length)}
            className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/50 border border-white/20 text-white flex items-center justify-center hover:bg-[#f47521] hover:border-[#f47521] transition-all"
          >
            <ChevronLeft size={20} />
          </button>
          <button
            onClick={() => changeTo((current + 1) % featured.length)}
            className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/50 border border-white/20 text-white flex items-center justify-center hover:bg-[#f47521] hover:border-[#f47521] transition-all"
          >
            <ChevronRight size={20} />
          </button>
        </>
      )}

      {/* Slide dots */}
      {featured.length > 1 && (
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex gap-2">
          {featured.map((_, i) => (
            <button
              key={i}
              onClick={() => changeTo(i)}
              className={`transition-all duration-300 rounded-full ${
                i === current
                  ? 'w-8 h-2 bg-[#f47521]'
                  : 'w-2 h-2 bg-white/30 hover:bg-white/60'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
