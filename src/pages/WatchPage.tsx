import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useSearchParams, Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowLeft, List, X, ChevronLeft, ChevronRight,
  Loader2, Play, Search, Server, RefreshCw, AlertTriangle,
} from 'lucide-react';
import { getAnimeById, getAnimeEpisodes } from '../api/jikan';
import { getAnimeStream, SERVERS, type Server as StreamServer, type StreamData } from '../api/streaming';
import HLSPlayer from '../components/HLSPlayer';
import type { AnimeEpisode } from '../types/anime';

export default function WatchPage() {
  const { id } = useParams<{ id: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const animeId = parseInt(id ?? '0');
  const epNumber = parseInt(searchParams.get('ep') ?? '1');

  const [server, setServer] = useState<StreamServer>('vidcloud');
  const [streamData, setStreamData] = useState<StreamData | null>(null);
  const [streamLoading, setStreamLoading] = useState(true);
  const [streamError, setStreamError] = useState<string | null>(null);
  const [showEpisodes, setShowEpisodes] = useState(true);
  const [epSearch, setEpSearch] = useState('');
  const [epPage, setEpPage] = useState(1);
  const epListRef = useRef<HTMLDivElement>(null);
  const loadedRef = useRef(false);

  // ── Anime metadata ────────────────────────────────────────────────
  const { data: anime, isLoading: animeLoading } = useQuery({
    queryKey: ['anime', animeId],
    queryFn: () => getAnimeById(animeId),
    enabled: !!animeId,
    staleTime: 60 * 60 * 1000,
  });

  // ── Episode list from Jikan (sidebar) ────────────────────────────
  const { data: epData, isLoading: epLoading } = useQuery({
    queryKey: ['episodes', animeId, epPage],
    queryFn: () => getAnimeEpisodes(animeId, epPage),
    enabled: !!animeId,
    staleTime: 60 * 60 * 1000,
  });

  const episodes: AnimeEpisode[] = epData?.data ?? [];
  const hasNextEpPage = epData?.pagination?.has_next_page ?? false;
  const totalEps = anime?.episodes ?? null;

  // ── Load stream from Supabase Edge Function ───────────────────────
  const loadStream = useCallback(async (title: string, ep: number, srv: StreamServer) => {
    setStreamLoading(true);
    setStreamError(null);
    setStreamData(null);
    try {
      const data = await getAnimeStream(title, ep, srv);
      setStreamData(data);
    } catch (err: any) {
      setStreamError(err?.message ?? 'Failed to load stream. Try a different server.');
    } finally {
      setStreamLoading(false);
    }
  }, []);

  // Load when anime title is ready
  useEffect(() => {
    if (!anime) return;
    const title = anime.title_english || anime.title;
    loadStream(title, epNumber, server);
    loadedRef.current = true;
  }, [anime]);

  // Reload when episode or server changes (after initial load)
  useEffect(() => {
    if (!anime || !loadedRef.current) return;
    const title = anime.title_english || anime.title;
    loadStream(title, epNumber, server);
  }, [epNumber, server]);

  // Auto-scroll active episode into view
  useEffect(() => {
    const el = epListRef.current?.querySelector(`[data-ep="${epNumber}"]`);
    el?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [epNumber, episodes.length]);

  const goToEpisode = (n: number) => setSearchParams({ ep: n.toString() });

  const animeTitle = anime ? (anime.title_english || anime.title) : '…';
  const filteredEps = epSearch
    ? episodes.filter(
        (e) =>
          e.mal_id.toString().includes(epSearch) ||
          e.title?.toLowerCase().includes(epSearch.toLowerCase())
      )
    : episodes;

  // Generate numbered list when Jikan has no episode data (movies / short series)
  const epNumbers = totalEps
    ? Array.from({ length: totalEps }, (_, i) => i + 1)
    : [];

  if (animeLoading) {
    return (
      <div className="min-h-screen bg-[#0f0f0f] flex items-center justify-center">
        <Loader2 size={40} className="text-[#f47521] animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0f0f0f] flex flex-col">

      {/* ── Top bar ─────────────────────────────────────────────── */}
      <div className="sticky top-0 z-40 bg-[#0f0f0f]/95 backdrop-blur-md border-b border-white/5 px-3 py-2 flex-shrink-0">
        <div className="flex items-center gap-2 sm:gap-3">

          <button
            onClick={() => navigate(`/anime/${animeId}`)}
            className="flex items-center gap-1 text-gray-400 hover:text-white transition-colors flex-shrink-0"
          >
            <ArrowLeft size={18} />
            <span className="text-sm hidden sm:block">Back</span>
          </button>

          <div className="flex-1 min-w-0">
            <p className="text-white font-semibold text-sm truncate">{animeTitle}</p>
            <p className="text-gray-500 text-xs">
              Episode {epNumber}{totalEps ? ` / ${totalEps}` : ''}
            </p>
          </div>

          {/* Server pills */}
          <div className="flex items-center gap-1 flex-shrink-0">
            <Server size={13} className="text-[#f47521] hidden sm:block" />
            {SERVERS.map((s) => (
              <button
                key={s}
                onClick={() => setServer(s)}
                className={`px-2 py-1 rounded-lg text-xs font-semibold capitalize transition-all ${
                  server === s
                    ? 'bg-[#f47521] text-white'
                    : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white'
                }`}
              >
                {s}
              </button>
            ))}
          </div>

          {/* Retry */}
          <button
            onClick={() => anime && loadStream(anime.title_english || anime.title, epNumber, server)}
            className="p-1.5 text-gray-500 hover:text-[#f47521] transition-colors"
            title="Retry"
          >
            <RefreshCw size={15} />
          </button>

          {/* Episode toggle */}
          <button
            onClick={() => setShowEpisodes((v) => !v)}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all flex-shrink-0 ${
              showEpisodes
                ? 'bg-[#f47521]/10 text-[#f47521] border border-[#f47521]/30'
                : 'bg-white/5 text-gray-400 border border-white/10 hover:bg-white/10'
            }`}
          >
            {showEpisodes ? <X size={13} /> : <List size={13} />}
            <span className="hidden sm:block">Episodes</span>
          </button>
        </div>
      </div>

      {/* ── Body ────────────────────────────────────────────────── */}
      <div className="flex flex-1 overflow-hidden">

        {/* Player column */}
        <div className="flex-1 min-w-0 flex flex-col p-3 sm:p-4 gap-3">

          {/* ── Video player ── */}
          {streamLoading ? (
            <div className="w-full aspect-video bg-black rounded-xl flex flex-col items-center justify-center gap-3">
              <Loader2 size={48} className="text-[#f47521] animate-spin" />
              <div className="text-center">
                <p className="text-white font-medium text-sm">Loading stream…</p>
                <p className="text-gray-500 text-xs mt-1">
                  Fetching from {server} via Supabase proxy
                </p>
              </div>
            </div>
          ) : streamError ? (
            <StreamError
              error={streamError}
              onRetry={() => anime && loadStream(anime.title_english || anime.title, epNumber, server)}
              server={server}
              onServerChange={(s) => setServer(s)}
            />
          ) : streamData && streamData.sources.length > 0 ? (
            <HLSPlayer
              sources={streamData.sources}
              subtitles={streamData.subtitles}
              title={animeTitle}
              episode={`Episode ${epNumber}`}
              onPrev={epNumber > 1 ? () => goToEpisode(epNumber - 1) : undefined}
              onNext={!totalEps || epNumber < totalEps ? () => goToEpisode(epNumber + 1) : undefined}
              hasPrev={epNumber > 1}
              hasNext={!totalEps || epNumber < totalEps}
            />
          ) : null}

          {/* Episode nav */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => epNumber > 1 && goToEpisode(epNumber - 1)}
              disabled={epNumber <= 1}
              className="flex items-center gap-1.5 px-4 py-2 bg-white/5 hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed rounded-xl text-white text-sm font-medium transition-all border border-white/5"
            >
              <ChevronLeft size={16} />
              Prev
            </button>

            <div className="flex-1 text-center">
              <p className="text-white text-sm font-semibold">Episode {epNumber}</p>
              {episodes.find((e) => e.mal_id === epNumber)?.title && (
                <p className="text-gray-500 text-xs truncate">
                  {episodes.find((e) => e.mal_id === epNumber)?.title}
                </p>
              )}
            </div>

            <button
              onClick={() => goToEpisode(epNumber + 1)}
              disabled={!!totalEps && epNumber >= totalEps}
              className="flex items-center gap-1.5 px-4 py-2 bg-white/5 hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed rounded-xl text-white text-sm font-medium transition-all border border-white/5"
            >
              Next
              <ChevronRight size={16} />
            </button>
          </div>

          {/* Anime info strip */}
          {anime && (
            <div className="flex gap-3 p-3 bg-white/3 rounded-xl border border-white/5">
              <img
                src={anime.images.jpg.image_url}
                alt={animeTitle}
                className="w-12 h-16 rounded-lg object-cover flex-shrink-0"
              />
              <div className="flex-1 min-w-0">
                <Link
                  to={`/anime/${animeId}`}
                  className="text-white font-bold text-sm hover:text-[#f47521] transition-colors block truncate"
                >
                  {animeTitle}
                </Link>
                <p className="text-gray-500 text-xs mt-0.5">
                  {anime.type} · {anime.episodes ?? '?'} eps · {anime.status}
                </p>
                <div className="flex flex-wrap gap-1 mt-1.5">
                  {anime.genres.slice(0, 4).map((g) => (
                    <span
                      key={g.mal_id}
                      className="text-xs text-[#f47521] bg-[#f47521]/10 px-1.5 py-0.5 rounded"
                    >
                      {g.name}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ── Episode sidebar (desktop) ────────────────────────── */}
        {showEpisodes && (
          <div className="hidden lg:flex flex-col w-72 xl:w-80 border-l border-white/5 bg-[#0a0a0a] flex-shrink-0">
            <div className="px-3 py-3 border-b border-white/5 flex-shrink-0 space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-white font-bold text-sm">
                  Episodes
                  {totalEps && (
                    <span className="ml-1.5 text-gray-500 font-normal text-xs">
                      {totalEps} total
                    </span>
                  )}
                </h3>
              </div>
              <div className="relative">
                <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-500" />
                <input
                  value={epSearch}
                  onChange={(e) => setEpSearch(e.target.value)}
                  placeholder="Search episodes…"
                  className="w-full bg-white/5 border border-white/10 rounded-lg pl-7 pr-3 py-1.5 text-xs text-white placeholder-gray-500 outline-none focus:border-[#f47521]/40"
                />
              </div>
            </div>

            <div ref={epListRef} className="flex-1 overflow-y-auto p-1.5 space-y-0.5">
              {epLoading && (
                <div className="flex justify-center py-8">
                  <Loader2 size={20} className="text-[#f47521] animate-spin" />
                </div>
              )}

              {/* Jikan episode list */}
              {filteredEps.map((ep) => (
                <EpButton
                  key={ep.mal_id}
                  num={ep.mal_id}
                  title={ep.title}
                  current={ep.mal_id === epNumber}
                  onClick={() => goToEpisode(ep.mal_id)}
                />
              ))}

              {/* Fallback: numbered list when Jikan has no data */}
              {!epLoading && episodes.length === 0 &&
                epNumbers.map((n) => (
                  <EpButton
                    key={n}
                    num={n}
                    title={null}
                    current={n === epNumber}
                    onClick={() => goToEpisode(n)}
                  />
                ))}

              {/* Pagination */}
              {(hasNextEpPage || epPage > 1) && (
                <div className="flex gap-2 pt-2 pb-1">
                  {epPage > 1 && (
                    <button
                      onClick={() => setEpPage((p) => p - 1)}
                      className="flex-1 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 text-xs"
                    >
                      ← Prev
                    </button>
                  )}
                  {hasNextEpPage && (
                    <button
                      onClick={() => setEpPage((p) => p + 1)}
                      className="flex-1 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 text-xs"
                    >
                      More →
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* ── Mobile episode grid (bottom) ─────────────────────── */}
      {showEpisodes && (
        <div className="lg:hidden border-t border-white/5 bg-[#0a0a0a] max-h-44 flex flex-col flex-shrink-0">
          <div className="px-3 py-2 border-b border-white/5 flex items-center justify-between flex-shrink-0">
            <p className="text-white font-bold text-xs">Episodes</p>
            <button onClick={() => setShowEpisodes(false)} className="text-gray-500 hover:text-white">
              <X size={15} />
            </button>
          </div>
          <div className="overflow-y-auto flex-1 p-2">
            <div className="flex flex-wrap gap-1.5">
              {(episodes.length > 0 ? episodes.map((e) => e.mal_id) : epNumbers).map((n) => (
                <button
                  key={n}
                  onClick={() => { goToEpisode(n); setShowEpisodes(false); }}
                  className={`w-10 h-10 rounded-lg text-xs font-bold transition-all ${
                    n === epNumber
                      ? 'bg-[#f47521] text-white'
                      : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Sub-components ───────────────────────────────────────────────────

function EpButton({
  num, title, current, onClick,
}: { num: number; title: string | null; current: boolean; onClick: () => void }) {
  return (
    <button
      data-ep={num}
      onClick={onClick}
      className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left transition-all group ${
        current
          ? 'bg-[#f47521]/10 border border-[#f47521]/30'
          : 'hover:bg-white/5 border border-transparent'
      }`}
    >
      <div
        className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 text-xs font-bold transition-all ${
          current
            ? 'bg-[#f47521] text-white'
            : 'bg-white/5 text-gray-500 group-hover:bg-white/10 group-hover:text-white'
        }`}
      >
        {current ? <Play size={12} className="ml-0.5" /> : num}
      </div>
      <p
        className={`text-xs font-medium truncate flex-1 ${
          current ? 'text-[#f47521]' : 'text-gray-400 group-hover:text-white'
        }`}
      >
        {title || `Episode ${num}`}
      </p>
    </button>
  );
}

function StreamError({
  error, onRetry, server, onServerChange,
}: {
  error: string;
  onRetry: () => void;
  server: string;
  onServerChange: (s: StreamServer) => void;
}) {
  return (
    <div className="w-full aspect-video bg-[#111] rounded-xl flex flex-col items-center justify-center gap-4 p-6 text-center">
      <div className="w-14 h-14 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center">
        <AlertTriangle size={24} className="text-red-400" />
      </div>
      <div>
        <p className="text-white font-semibold mb-1">Stream Unavailable</p>
        <p className="text-gray-400 text-sm max-w-sm">{error}</p>
      </div>
      <div className="flex flex-wrap gap-2 justify-center">
        <button
          onClick={onRetry}
          className="flex items-center gap-1.5 px-5 py-2 bg-[#f47521] hover:bg-[#d4621a] text-white font-bold rounded-full text-sm transition-all"
        >
          <RefreshCw size={14} />
          Retry
        </button>
        {SERVERS.filter((s) => s !== server).map((s) => (
          <button
            key={s}
            onClick={() => onServerChange(s)}
            className="px-5 py-2 bg-white/5 hover:bg-white/10 text-white font-semibold rounded-full text-sm border border-white/10 capitalize transition-all"
          >
            Try {s}
          </button>
        ))}
      </div>
    </div>
  );
}
