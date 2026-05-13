// All streaming goes through Supabase Edge Functions:
//   anime-stream  → calls Consumet server-side (no CORS)
//   hls-proxy     → rewrites m3u8 segments with correct Referer header
//
// This means HLS.js can play directly in the browser with zero CORS issues.

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string;

export const ANIME_STREAM_URL = `${SUPABASE_URL}/functions/v1/anime-stream`;
export const HLS_PROXY_URL    = `${SUPABASE_URL}/functions/v1/hls-proxy`;

export interface VideoSource {
  url: string;
  quality: string;
  isM3U8: boolean;
}

export interface Subtitle {
  url: string;
  lang: string;
}

export interface StreamData {
  sources: VideoSource[];
  subtitles: Subtitle[];
  episodeId?: string;
}

export const SERVERS = ['vidcloud', 'vid2', 'streamsb', 'streamtape'] as const;
export type Server = typeof SERVERS[number];

/**
 * Fetch streaming sources for an anime episode via the Supabase Edge Function.
 * The returned URLs are already proxied through hls-proxy, so HLS.js can play
 * them directly without CORS or Referer restrictions.
 */
export async function getAnimeStream(
  title: string,
  episode: number,
  server: Server = 'vidcloud'
): Promise<StreamData> {
  const url = new URL(ANIME_STREAM_URL);
  url.searchParams.set('title', title);
  url.searchParams.set('episode', episode.toString());
  url.searchParams.set('server', server);

  const res = await fetch(url.toString(), { signal: AbortSignal.timeout(20000) });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `Stream API error ${res.status}`);
  }

  return res.json() as Promise<StreamData>;
}

/** Wrap any URL through the HLS proxy (useful for subtitle VTT files, etc.) */
export function proxyUrl(raw: string): string {
  return `${HLS_PROXY_URL}?url=${encodeURIComponent(raw)}`;
}
