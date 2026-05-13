import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Star, Clock, Calendar, Users, TrendingUp, ChevronDown,
  ChevronUp, ExternalLink, Play, BookOpen, Award, Globe
} from 'lucide-react';
import {
  getAnimeById, getAnimeEpisodes, getAnimeCharacters, getAnimeRecommendations
} from '../api/jikan';
import VideoPlayer from '../components/VideoPlayer';
import AnimeCard from '../components/AnimeCard';
import { formatScore, formatNumber, getStatusColor, getRatingBadge, getGenreColor } from '../utils/helpers';
import type { Anime } from '../types/anime';

export default function AnimePage() {
  const { id } = useParams<{ id: string }>();
  const animeId = parseInt(id ?? '0');
  const [showFullSynopsis, setShowFullSynopsis] = useState(false);
  const [activeTab, setActiveTab] = useState<'episodes' | 'characters' | 'recommendations'>('episodes');

  const { data: anime, isLoading } = useQuery({
    queryKey: ['anime', animeId],
    queryFn: () => getAnimeById(animeId),
    enabled: !!animeId,
    staleTime: 30 * 60 * 1000,
  });

  const { data: episodesData, isLoading: epLoading } = useQuery({
    queryKey: ['episodes', animeId],
    queryFn: () => getAnimeEpisodes(animeId),
    enabled: !!animeId && activeTab === 'episodes',
    staleTime: 30 * 60 * 1000,
  });

  const { data: characters, isLoading: charLoading } = useQuery({
    queryKey: ['characters', animeId],
    queryFn: () => getAnimeCharacters(animeId),
    enabled: !!animeId && activeTab === 'characters',
    staleTime: 30 * 60 * 1000,
  });

  const { data: recs, isLoading: recsLoading } = useQuery({
    queryKey: ['recommendations', animeId],
    queryFn: () => getAnimeRecommendations(animeId),
    enabled: !!animeId && activeTab === 'recommendations',
    staleTime: 30 * 60 * 1000,
  });

  if (isLoading) return <PageSkeleton />;
  if (!anime) return <NotFound />;

  const title = anime.title_english || anime.title;
  const imageUrl = anime.images.jpg.large_image_url;
  const rating = getRatingBadge(anime.rating);
  const synopsis = anime.synopsis ?? 'No synopsis available.';
  const episodes = episodesData?.data ?? [];
  const recs_list = (recs ?? []).slice(0, 12);

  return (
    <div className="min-h-screen bg-[#0f0f0f]">
      {/* Hero backdrop */}
      <div className="relative h-80 sm:h-96 overflow-hidden">
        <img src={imageUrl} alt="" className="w-full h-full object-cover object-top blur-sm scale-105 opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[#0f0f0f]" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0f0f0f]/70 via-transparent to-[#0f0f0f]/70" />
      </div>

      {/* Main content */}
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top section: poster + info */}
        <div className="relative -mt-36 sm:-mt-48 flex flex-col sm:flex-row gap-6 sm:gap-8 pb-8">
          {/* Poster */}
          <div className="flex-shrink-0 self-start mx-auto sm:mx-0">
            <div className="w-48 sm:w-56 rounded-2xl overflow-hidden shadow-2xl shadow-black/80 ring-2 ring-white/10">
              <img src={imageUrl} alt={title} className="w-full aspect-[3/4] object-cover" />
            </div>

            {/* Action buttons */}
            <div className="mt-4 space-y-2 w-48 sm:w-56">
              {/* Primary: Watch Now */}
              <Link
                to={`/watch/${anime.mal_id}?ep=1`}
                className="w-full flex items-center justify-center gap-2 bg-[#f47521] hover:bg-[#d4621a] text-white font-bold py-2.5 rounded-xl transition-all hover:shadow-lg hover:shadow-orange-500/30"
              >
                <Play size={16} fill="white" />
                Watch Now
              </Link>

              {anime.trailer?.youtube_id && (
                <button
                  onClick={() => document.getElementById('trailer')?.scrollIntoView({ behavior: 'smooth' })}
                  className="w-full flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 text-gray-300 font-semibold py-2.5 rounded-xl border border-white/10 transition-all text-sm"
                >
                  <Play size={14} />
                  Watch Trailer
                </button>
              )}
              {anime.url && (
                <a
                  href={anime.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 text-gray-300 font-semibold py-2.5 rounded-xl border border-white/10 transition-all text-sm"
                >
                  <ExternalLink size={14} />
                  View on MAL
                </a>
              )}
            </div>
          </div>

          {/* Info */}
          <div className="flex-1 pt-4 sm:pt-16">
            {/* Title & badges */}
            <div className="flex flex-wrap items-start gap-3 mb-2">
              <span className={`text-xs font-bold px-2 py-1 rounded ${rating.color}`}>
                {rating.label}
              </span>
              {anime.airing && (
                <span className="flex items-center gap-1 bg-green-500/20 text-green-400 border border-green-500/30 text-xs font-semibold px-2 py-1 rounded">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                  AIRING
                </span>
              )}
            </div>

            <h1 className="text-white text-3xl sm:text-4xl font-black leading-tight mb-1">{title}</h1>
            {anime.title_japanese && (
              <p className="text-gray-400 text-sm mb-4">{anime.title_japanese}</p>
            )}

            {/* Stats row */}
            <div className="flex flex-wrap gap-4 sm:gap-6 mb-5">
              {anime.score && (
                <div className="flex flex-col items-center bg-white/5 rounded-xl px-4 py-2.5 border border-white/10">
                  <div className="flex items-center gap-1.5 text-[#f47521]">
                    <Star size={18} fill="currentColor" />
                    <span className="text-2xl font-black text-white">{formatScore(anime.score)}</span>
                  </div>
                  <span className="text-gray-500 text-xs">{formatNumber(anime.scored_by ?? 0)} votes</span>
                </div>
              )}
              {anime.rank && (
                <div className="flex flex-col items-center bg-white/5 rounded-xl px-4 py-2.5 border border-white/10">
                  <div className="flex items-center gap-1 text-yellow-400">
                    <Award size={16} />
                    <span className="text-2xl font-black text-white">#{anime.rank}</span>
                  </div>
                  <span className="text-gray-500 text-xs">Ranked</span>
                </div>
              )}
              {anime.popularity && (
                <div className="flex flex-col items-center bg-white/5 rounded-xl px-4 py-2.5 border border-white/10">
                  <div className="flex items-center gap-1 text-blue-400">
                    <TrendingUp size={16} />
                    <span className="text-2xl font-black text-white">#{anime.popularity}</span>
                  </div>
                  <span className="text-gray-500 text-xs">Popularity</span>
                </div>
              )}
              {anime.members && (
                <div className="flex flex-col items-center bg-white/5 rounded-xl px-4 py-2.5 border border-white/10">
                  <div className="flex items-center gap-1 text-purple-400">
                    <Users size={16} />
                    <span className="text-2xl font-black text-white">{formatNumber(anime.members)}</span>
                  </div>
                  <span className="text-gray-500 text-xs">Members</span>
                </div>
              )}
            </div>

            {/* Genres */}
            {anime.genres.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-5">
                {anime.genres.map((g) => (
                  <Link
                    key={g.mal_id}
                    to={`/browse?genre=${g.mal_id}`}
                    className={`text-sm px-3 py-1.5 rounded-full border font-medium hover:scale-105 transition-all ${getGenreColor(g.name)}`}
                  >
                    {g.name}
                  </Link>
                ))}
                {anime.themes.map((t) => (
                  <span key={t.mal_id} className="text-sm px-3 py-1.5 rounded-full border border-white/10 text-gray-400">
                    {t.name}
                  </span>
                ))}
              </div>
            )}

            {/* Quick meta */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-3 gap-x-6 text-sm mb-5">
              <MetaItem icon={<TvIcon size={14} />} label="Type" value={anime.type} />
              <MetaItem icon={<Clock size={14} />} label="Episodes" value={anime.episodes?.toString() ?? 'Ongoing'} />
              <MetaItem icon={<Clock size={14} />} label="Duration" value={anime.duration?.split(' per')[0] ?? 'N/A'} />
              <MetaItem icon={<Calendar size={14} />} label="Status" value={anime.status} statusClass={getStatusColor(anime.status)} />
              <MetaItem icon={<Calendar size={14} />} label="Aired" value={anime.aired.string} />
              {anime.studios.length > 0 && (
                <MetaItem icon={<Globe size={14} />} label="Studio" value={anime.studios.map(s => s.name).join(', ')} />
              )}
            </div>

            {/* Synopsis */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <BookOpen size={16} className="text-[#f47521]" />
                <h3 className="text-white font-semibold text-sm uppercase tracking-wide">Synopsis</h3>
              </div>
              <p className={`text-gray-300 text-sm leading-relaxed ${!showFullSynopsis ? 'line-clamp-4' : ''}`}>
                {synopsis}
              </p>
              {synopsis.length > 300 && (
                <button
                  onClick={() => setShowFullSynopsis(!showFullSynopsis)}
                  className="mt-2 flex items-center gap-1 text-[#f47521] text-sm font-medium hover:underline"
                >
                  {showFullSynopsis ? <><ChevronUp size={14} />Show less</> : <><ChevronDown size={14} />Read more</>}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Trailer */}
        {anime.trailer?.youtube_id && (
          <div id="trailer" className="mb-10 scroll-mt-20">
            <SectionHeader title="Official Trailer" />
            <div className="max-w-3xl">
              <VideoPlayer anime={anime} />
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="mb-6">
          <div className="flex gap-1 bg-white/5 rounded-xl p-1 w-fit border border-white/10">
            {(['episodes', 'characters', 'recommendations'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-5 py-2 rounded-lg text-sm font-semibold capitalize transition-all ${
                  activeTab === tab
                    ? 'bg-[#f47521] text-white shadow-lg'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Tab content */}
        <div className="mb-12">
          {activeTab === 'episodes' && (
            <EpisodesTab episodes={episodes} loading={epLoading} animeId={animeId} />
          )}
          {activeTab === 'characters' && (
            <CharactersTab characters={characters ?? []} loading={charLoading} />
          )}
          {activeTab === 'recommendations' && (
            <RecsTab recs={recs_list} loading={recsLoading} />
          )}
        </div>
      </div>
    </div>
  );
}

function MetaItem({ icon, label, value, statusClass }: { icon: React.ReactNode; label: string; value?: string | null; statusClass?: string }) {
  if (!value) return null;
  return (
    <div className="flex items-start gap-2">
      <span className="text-[#f47521] mt-0.5 flex-shrink-0">{icon}</span>
      <div>
        <span className="text-gray-500 text-xs block">{label}</span>
        <span className={`font-medium text-sm ${statusClass || 'text-white'}`}>{value}</span>
      </div>
    </div>
  );
}

function SectionHeader({ title }: { title: string }) {
  return (
    <h2 className="text-white text-xl font-bold flex items-center gap-3 mb-4">
      <span className="w-1 h-6 bg-[#f47521] rounded-full inline-block" />
      {title}
    </h2>
  );
}

function EpisodesTab({ episodes, loading, animeId }: { episodes: any[]; loading: boolean; animeId: number }) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} className="skeleton h-16 rounded-xl" />
        ))}
      </div>
    );
  }
  if (episodes.length === 0) {
    return (
      <div className="text-center py-16 text-gray-500">
        <TvIcon size={48} className="mx-auto mb-3 opacity-30" />
        <p>No episode data available yet.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
      {episodes.map((ep: any) => (
        <Link
          key={ep.mal_id}
          to={`/watch/${animeId}?ep=${ep.mal_id}`}
          className="flex items-center gap-3 bg-white/5 hover:bg-[#f47521]/10 border border-white/5 hover:border-[#f47521]/30 rounded-xl p-3.5 transition-all group cursor-pointer"
        >
          <div className="w-10 h-10 rounded-lg bg-[#f47521]/10 border border-[#f47521]/20 flex items-center justify-center flex-shrink-0 group-hover:bg-[#f47521] transition-all">
            <Play size={14} fill="currentColor" className="text-[#f47521] group-hover:text-white ml-0.5 transition-colors" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white text-sm font-medium truncate group-hover:text-[#f47521] transition-colors">
              {ep.title || `Episode ${ep.mal_id}`}
            </p>
            {ep.aired && (
              <p className="text-gray-500 text-xs">{new Date(ep.aired).toLocaleDateString()}</p>
            )}
          </div>
          {ep.score > 0 && (
            <span className="flex-shrink-0 flex items-center gap-1 text-xs text-gray-400">
              <Star size={10} fill="#f47521" className="text-[#f47521]" />
              {ep.score.toFixed(1)}
            </span>
          )}
        </Link>
      ))}
    </div>
  );
}

function CharactersTab({ characters, loading }: { characters: any[]; loading: boolean }) {
  if (loading) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} className="space-y-2">
            <div className="skeleton w-full aspect-square rounded-xl" />
            <div className="skeleton h-3 rounded w-3/4" />
          </div>
        ))}
      </div>
    );
  }
  if (characters.length === 0) {
    return <p className="text-center py-12 text-gray-500">No character data available.</p>;
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
      {characters.slice(0, 24).map((c: any) => (
        <div key={c.character.mal_id} className="group">
          <div className="overflow-hidden rounded-xl aspect-square bg-[#1e1e1e]">
            <img
              src={c.character.images.jpg.image_url}
              alt={c.character.name}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
              onError={(e) => { (e.target as HTMLImageElement).src = 'https://placehold.co/200x200/1e1e1e/666?text=?'; }}
            />
          </div>
          <div className="mt-2 px-0.5">
            <p className="text-white text-xs font-semibold leading-tight group-hover:text-[#f47521] transition-colors truncate">
              {c.character.name}
            </p>
            <p className="text-gray-500 text-xs">{c.role}</p>
            {c.voice_actors?.find((v: any) => v.language === 'Japanese') && (
              <p className="text-gray-600 text-xs truncate">
                CV: {c.voice_actors.find((v: any) => v.language === 'Japanese').person.name}
              </p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

function RecsTab({ recs, loading }: { recs: any[]; loading: boolean }) {
  if (loading) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} className="space-y-2">
            <div className="skeleton w-full h-48 rounded-xl" />
            <div className="skeleton h-3 rounded" />
          </div>
        ))}
      </div>
    );
  }
  if (recs.length === 0) {
    return <p className="text-center py-12 text-gray-500">No recommendations yet.</p>;
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
      {recs.map((r: any) => (
        <AnimeCard key={r.entry.mal_id} anime={r.entry as Anime} size="sm" />
      ))}
    </div>
  );
}

function PageSkeleton() {
  return (
    <div className="min-h-screen bg-[#0f0f0f]">
      <div className="skeleton h-96" />
      <div className="max-w-[1400px] mx-auto px-6 -mt-40 flex gap-8">
        <div className="skeleton w-56 h-72 rounded-2xl flex-shrink-0" />
        <div className="flex-1 pt-16 space-y-4">
          <div className="skeleton h-8 w-3/4 rounded" />
          <div className="skeleton h-5 w-1/2 rounded" />
          <div className="flex gap-3">
            {[80, 80, 80, 80].map((w, i) => <div key={i} className={`skeleton h-16 w-${w} rounded-xl`} />)}
          </div>
          <div className="skeleton h-4 rounded" />
          <div className="skeleton h-4 rounded w-5/6" />
          <div className="skeleton h-4 rounded w-4/6" />
        </div>
      </div>
    </div>
  );
}

function NotFound() {
  return (
    <div className="min-h-screen bg-[#0f0f0f] flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-6xl font-black text-[#f47521] mb-4">404</h1>
        <p className="text-gray-400 mb-6">Anime not found</p>
        <Link to="/" className="bg-[#f47521] text-white px-6 py-3 rounded-full font-semibold hover:bg-[#d4621a] transition-colors">
          Go Home
        </Link>
      </div>
    </div>
  );
}

function TvIcon({ size, className }: { size?: number; className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size ?? 24}
      height={size ?? 24}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <rect width="20" height="15" x="2" y="7" rx="2" ry="2" />
      <polyline points="17 2 12 7 7 2" />
    </svg>
  );
}
