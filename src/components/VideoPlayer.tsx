import { useState } from 'react';
import { Play, ExternalLink } from 'lucide-react';
import type { Anime } from '../types/anime';

interface VideoPlayerProps {
  anime: Anime;
}

export default function VideoPlayer({ anime }: VideoPlayerProps) {
  const [playing, setPlaying] = useState(false);
  const trailer = anime.trailer;
  const hasTrailer = !!trailer?.youtube_id;

  if (!hasTrailer) {
    return (
      <div className="w-full aspect-video bg-[#1a1a1a] rounded-xl flex flex-col items-center justify-center border border-white/5">
        <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-3">
          <Play size={28} className="text-gray-500 ml-1" />
        </div>
        <p className="text-gray-400 text-sm font-medium">No trailer available</p>
      </div>
    );
  }

  const thumbnailUrl = trailer.images?.maximum_image_url
    || trailer.images?.large_image_url
    || `https://img.youtube.com/vi/${trailer.youtube_id}/maxresdefault.jpg`;

  const embedUrl = `https://www.youtube.com/embed/${trailer.youtube_id}?autoplay=1&rel=0&modestbranding=1`;

  return (
    <div className="w-full rounded-xl overflow-hidden bg-black border border-white/5 shadow-2xl">
      {playing ? (
        <div className="relative w-full aspect-video">
          <iframe
            src={embedUrl}
            title="Anime Trailer"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="absolute inset-0 w-full h-full"
          />
        </div>
      ) : (
        <div
          className="relative w-full aspect-video cursor-pointer group"
          onClick={() => setPlaying(true)}
        >
          <img
            src={thumbnailUrl}
            alt="Trailer thumbnail"
            className="w-full h-full object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).src = `https://img.youtube.com/vi/${trailer.youtube_id}/hqdefault.jpg`;
            }}
          />
          <div className="absolute inset-0 bg-black/40 group-hover:bg-black/30 transition-colors" />

          {/* Play button */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-20 h-20 rounded-full bg-[#f47521]/90 group-hover:bg-[#f47521] flex items-center justify-center transform group-hover:scale-110 transition-all duration-300 shadow-2xl shadow-orange-500/50">
              <Play size={32} fill="white" className="text-white ml-2" />
            </div>
          </div>

          {/* Trailer label */}
          <div className="absolute bottom-4 left-4 flex items-center gap-2 bg-black/70 backdrop-blur-sm px-3 py-1.5 rounded-full">
            <span className="w-4 h-4 rounded-sm bg-red-500 flex items-center justify-center">
              <Play size={8} fill="white" className="text-white ml-0.5" />
            </span>
            <span className="text-white text-sm font-semibold">Official Trailer</span>
          </div>
        </div>
      )}

      {/* Watch on YouTube link */}
      {trailer.url && (
        <div className="px-4 py-3 border-t border-white/5 flex items-center justify-between">
          <span className="text-gray-400 text-sm">Trailer courtesy of YouTube</span>
          <a
            href={trailer.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-sm text-[#f47521] hover:text-orange-400 font-medium transition-colors"
          >
            Watch on YouTube <ExternalLink size={14} />
          </a>
        </div>
      )}
    </div>
  );
}
