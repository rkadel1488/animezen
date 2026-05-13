import { useEffect, useRef, useState, useCallback } from 'react';
import Hls from 'hls.js';
import {
  Play, Pause, Volume2, VolumeX, Maximize, Minimize,
  SkipForward, SkipBack, Settings, Subtitles, Loader2,
  ChevronDown, Check
} from 'lucide-react';
import type { VideoSource, Subtitle } from '../api/streaming';

interface HLSPlayerProps {
  sources: VideoSource[];
  subtitles?: Subtitle[];
  title?: string;
  episode?: string;
  onNext?: () => void;
  onPrev?: () => void;
  hasNext?: boolean;
  hasPrev?: boolean;
}

export default function HLSPlayer({
  sources,
  subtitles = [],
  title,
  episode,
  onNext,
  onPrev,
  hasNext,
  hasPrev,
}: HLSPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const controlsTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [showSubMenu, setShowSubMenu] = useState(false);
  const [selectedQuality, setSelectedQuality] = useState('auto');
  const [selectedSub, setSelectedSub] = useState<string | null>(null);
  const [buffered, setBuffered] = useState(0);

  // Get best source — prefer auto/1080p
  const getBestSource = useCallback(() => {
    const pref = ['auto', '1080p', '720p', '480p', '360p'];
    for (const q of pref) {
      const s = sources.find((src) => src.quality === q);
      if (s) return s;
    }
    return sources[0];
  }, [sources]);

  const loadSource = useCallback((src: VideoSource) => {
    const video = videoRef.current;
    if (!video) return;

    setLoading(true);
    setError(null);

    // Destroy existing HLS instance
    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

    const tryLoad = (url: string) => {
      if (Hls.isSupported() && src.isM3U8) {
        const hls = new Hls({
          enableWorker: true,
          lowLatencyMode: false,
          maxBufferLength: 30,
          maxMaxBufferLength: 60,
        });
        hlsRef.current = hls;

        hls.on(Hls.Events.MANIFEST_PARSED, () => {
          setLoading(false);
          video.play().catch(() => {});
        });

        hls.on(Hls.Events.ERROR, (_, data) => {
          if (data.fatal) {
            if (data.type === Hls.ErrorTypes.NETWORK_ERROR) {
              // Try CORS proxy
              const proxyUrl = `https://corsproxy.io/?${encodeURIComponent(url)}`;
              if (!url.includes('corsproxy.io')) {
                hls.destroy();
                tryLoad(proxyUrl);
              } else {
                setError('Could not load video stream. Try a different server.');
                setLoading(false);
              }
            } else {
              setError('Playback error. Try a different server.');
              setLoading(false);
            }
          }
        });

        hls.loadSource(url);
        hls.attachMedia(video);
      } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
        // Safari native HLS
        video.src = url;
        video.addEventListener('loadedmetadata', () => {
          setLoading(false);
          video.play().catch(() => {});
        }, { once: true });
      } else {
        // Non-HLS source
        video.src = url;
        setLoading(false);
      }
    };

    tryLoad(src.url);
    setSelectedQuality(src.quality);
  }, []);

  // Load on mount / source change
  useEffect(() => {
    const src = getBestSource();
    if (src) loadSource(src);
    return () => { hlsRef.current?.destroy(); };
  }, [sources, loadSource, getBestSource]);

  // Video event listeners
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    const onTimeUpdate = () => {
      setCurrentTime(video.currentTime);
      if (video.buffered.length > 0) {
        setBuffered((video.buffered.end(video.buffered.length - 1) / video.duration) * 100);
      }
    };
    const onDuration = () => setDuration(video.duration);
    const onWaiting = () => setLoading(true);
    const onCanPlay = () => setLoading(false);

    video.addEventListener('play', onPlay);
    video.addEventListener('pause', onPause);
    video.addEventListener('timeupdate', onTimeUpdate);
    video.addEventListener('durationchange', onDuration);
    video.addEventListener('waiting', onWaiting);
    video.addEventListener('canplay', onCanPlay);

    return () => {
      video.removeEventListener('play', onPlay);
      video.removeEventListener('pause', onPause);
      video.removeEventListener('timeupdate', onTimeUpdate);
      video.removeEventListener('durationchange', onDuration);
      video.removeEventListener('waiting', onWaiting);
      video.removeEventListener('canplay', onCanPlay);
    };
  }, []);

  // Fullscreen change listener
  useEffect(() => {
    const onChange = () => setFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  // Auto-hide controls
  const resetControlsTimer = useCallback(() => {
    setShowControls(true);
    clearTimeout(controlsTimer.current);
    if (playing) {
      controlsTimer.current = setTimeout(() => setShowControls(false), 3000);
    }
  }, [playing]);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) video.play();
    else video.pause();
  };

  const seek = (e: React.MouseEvent<HTMLDivElement>) => {
    const video = videoRef.current;
    if (!video || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    video.currentTime = ((e.clientX - rect.left) / rect.width) * duration;
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setMuted(video.muted);
  };

  const changeVolume = (e: React.ChangeEvent<HTMLInputElement>) => {
    const video = videoRef.current;
    if (!video) return;
    const v = parseFloat(e.target.value);
    video.volume = v;
    setVolume(v);
    setMuted(v === 0);
  };

  const skip = (secs: number) => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = Math.min(Math.max(0, video.currentTime + secs), duration);
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen();
    } else {
      document.exitFullscreen();
    }
  };

  const changeQuality = (src: VideoSource) => {
    const video = videoRef.current;
    const time = video?.currentTime ?? 0;
    loadSource(src);
    setTimeout(() => { if (video) video.currentTime = time; }, 500);
    setShowSettings(false);
  };

  const formatTime = (s: number) => {
    if (!isFinite(s)) return '0:00';
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m}:${sec.toString().padStart(2, '0')}`;
  };

  const progress = duration ? (currentTime / duration) * 100 : 0;

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      switch (e.key) {
        case ' ': case 'k': e.preventDefault(); togglePlay(); break;
        case 'ArrowRight': e.preventDefault(); skip(10); break;
        case 'ArrowLeft': e.preventDefault(); skip(-10); break;
        case 'ArrowUp': e.preventDefault(); { const v = Math.min(1, volume + 0.1); videoRef.current && (videoRef.current.volume = v); setVolume(v); } break;
        case 'ArrowDown': e.preventDefault(); { const v = Math.max(0, volume - 0.1); videoRef.current && (videoRef.current.volume = v); setVolume(v); } break;
        case 'f': toggleFullscreen(); break;
        case 'm': toggleMute(); break;
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [volume, playing]);

  return (
    <div
      ref={containerRef}
      className={`relative bg-black select-none group ${fullscreen ? 'fixed inset-0 z-[9999]' : 'w-full aspect-video rounded-xl overflow-hidden'}`}
      onMouseMove={resetControlsTimer}
      onMouseLeave={() => playing && setShowControls(false)}
      onClick={() => { togglePlay(); resetControlsTimer(); }}
    >
      {/* Video element */}
      <video
        ref={videoRef}
        className="w-full h-full object-contain"
        playsInline
        crossOrigin="anonymous"
      >
        {subtitles
          .filter((s) => selectedSub === null || s.lang === selectedSub)
          .map((s) => (
            <track key={s.lang} kind="subtitles" src={s.url} srcLang={s.lang.toLowerCase().slice(0, 2)} label={s.lang} default={s.lang.toLowerCase().includes('english')} />
          ))}
      </video>

      {/* Buffering spinner */}
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/30 pointer-events-none">
          <Loader2 size={52} className="text-[#f47521] animate-spin" />
        </div>
      )}

      {/* Error state */}
      {error && !loading && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 text-center p-6">
          <p className="text-white font-semibold text-lg mb-2">Playback Error</p>
          <p className="text-gray-400 text-sm mb-6 max-w-sm">{error}</p>
          <button
            onClick={(e) => { e.stopPropagation(); setError(null); loadSource(getBestSource()); }}
            className="px-6 py-2.5 bg-[#f47521] text-white font-bold rounded-full hover:bg-[#d4621a] transition-colors"
          >
            Retry
          </button>
        </div>
      )}

      {/* Controls overlay */}
      <div
        className={`absolute inset-0 flex flex-col justify-between transition-opacity duration-300 ${showControls || !playing ? 'opacity-100' : 'opacity-0'}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="bg-gradient-to-b from-black/80 to-transparent px-4 pt-3 pb-8">
          {title && (
            <div>
              <p className="text-white font-bold text-sm sm:text-base line-clamp-1">{title}</p>
              {episode && <p className="text-gray-300 text-xs">{episode}</p>}
            </div>
          )}
        </div>

        {/* Center controls */}
        <div className="flex items-center justify-center gap-6">
          {hasPrev && (
            <button onClick={onPrev} className="text-white/80 hover:text-white hover:scale-110 transition-all">
              <SkipBack size={28} />
            </button>
          )}
          <button
            onClick={togglePlay}
            className="w-16 h-16 rounded-full bg-white/10 hover:bg-[#f47521] border border-white/20 hover:border-[#f47521] flex items-center justify-center text-white transition-all hover:scale-110 backdrop-blur-sm"
          >
            {playing ? <Pause size={28} /> : <Play size={28} className="ml-1" />}
          </button>
          {hasNext && (
            <button onClick={onNext} className="text-white/80 hover:text-white hover:scale-110 transition-all">
              <SkipForward size={28} />
            </button>
          )}
        </div>

        {/* Bottom bar */}
        <div className="bg-gradient-to-t from-black/90 to-transparent px-3 pt-8 pb-3">
          {/* Progress bar */}
          <div
            className="relative h-1 bg-white/20 rounded-full cursor-pointer mb-3 group/progress hover:h-2 transition-all"
            onClick={seek}
          >
            {/* Buffered */}
            <div className="absolute left-0 top-0 h-full bg-white/30 rounded-full" style={{ width: `${buffered}%` }} />
            {/* Played */}
            <div className="absolute left-0 top-0 h-full bg-[#f47521] rounded-full" style={{ width: `${progress}%` }} />
            {/* Thumb */}
            <div
              className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-[#f47521] shadow-md opacity-0 group-hover/progress:opacity-100 transition-opacity"
              style={{ left: `calc(${progress}% - 6px)` }}
            />
          </div>

          {/* Controls row */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Play/Pause */}
            <button onClick={togglePlay} className="text-white hover:text-[#f47521] transition-colors">
              {playing ? <Pause size={20} /> : <Play size={20} />}
            </button>

            {/* Skip */}
            <button onClick={() => skip(-10)} className="text-white/70 hover:text-white transition-colors hidden sm:block">
              <SkipBack size={18} />
            </button>
            <button onClick={() => skip(10)} className="text-white/70 hover:text-white transition-colors hidden sm:block">
              <SkipForward size={18} />
            </button>

            {/* Volume */}
            <div className="flex items-center gap-1 group/vol">
              <button onClick={toggleMute} className="text-white hover:text-[#f47521] transition-colors">
                {muted || volume === 0 ? <VolumeX size={20} /> : <Volume2 size={20} />}
              </button>
              <input
                type="range" min="0" max="1" step="0.05"
                value={muted ? 0 : volume}
                onChange={changeVolume}
                className="w-0 group-hover/vol:w-20 transition-all duration-200 accent-[#f47521] cursor-pointer overflow-hidden"
                onClick={(e) => e.stopPropagation()}
              />
            </div>

            {/* Time */}
            <span className="text-white/80 text-xs font-mono ml-1">
              {formatTime(currentTime)} / {formatTime(duration)}
            </span>

            <div className="flex-1" />

            {/* Subtitles */}
            {subtitles.length > 0 && (
              <div className="relative">
                <button
                  onClick={(e) => { e.stopPropagation(); setShowSubMenu(!showSubMenu); setShowSettings(false); }}
                  className={`transition-colors ${selectedSub !== null ? 'text-[#f47521]' : 'text-white/70 hover:text-white'}`}
                >
                  <Subtitles size={20} />
                </button>
                {showSubMenu && (
                  <div className="absolute bottom-8 right-0 bg-[#1a1a1a] border border-white/10 rounded-xl min-w-[150px] overflow-hidden shadow-2xl z-20">
                    <button
                      onClick={() => { setSelectedSub(null); setShowSubMenu(false); }}
                      className="w-full flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-white/5 text-white/70"
                    >
                      {selectedSub === null && <Check size={14} className="text-[#f47521]" />}
                      <span className={selectedSub === null ? 'ml-0' : 'ml-5'}>Off</span>
                    </button>
                    {subtitles.map((s) => (
                      <button
                        key={s.lang}
                        onClick={() => { setSelectedSub(s.lang); setShowSubMenu(false); }}
                        className="w-full flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-white/5 text-white"
                      >
                        {selectedSub === s.lang && <Check size={14} className="text-[#f47521]" />}
                        <span className={selectedSub === s.lang ? '' : 'ml-5'}>{s.lang}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Quality settings */}
            {sources.length > 1 && (
              <div className="relative">
                <button
                  onClick={(e) => { e.stopPropagation(); setShowSettings(!showSettings); setShowSubMenu(false); }}
                  className="text-white/70 hover:text-white transition-colors flex items-center gap-1"
                >
                  <Settings size={18} />
                  <span className="text-xs hidden sm:block">{selectedQuality}</span>
                  <ChevronDown size={12} className="hidden sm:block" />
                </button>
                {showSettings && (
                  <div className="absolute bottom-8 right-0 bg-[#1a1a1a] border border-white/10 rounded-xl min-w-[130px] overflow-hidden shadow-2xl z-20">
                    <p className="text-gray-500 text-xs px-4 py-2 border-b border-white/5 uppercase tracking-wide">Quality</p>
                    {sources.map((src) => (
                      <button
                        key={src.quality}
                        onClick={() => changeQuality(src)}
                        className="w-full flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-white/5 text-white"
                      >
                        {selectedQuality === src.quality && <Check size={14} className="text-[#f47521]" />}
                        <span className={selectedQuality === src.quality ? '' : 'ml-5'}>{src.quality}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Fullscreen */}
            <button onClick={toggleFullscreen} className="text-white/70 hover:text-white transition-colors">
              {fullscreen ? <Minimize size={20} /> : <Maximize size={20} />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
