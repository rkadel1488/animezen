import axios from 'axios';
import type {
  Anime,
  AnimeEpisode,
  AnimeCharacter,
  AnimeReview,
  ApiResponse,
  SearchFilters,
  AnimeFilter,
} from '../types/anime';

const BASE_URL = 'https://api.jikan.moe/v4';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
});

// Request queue to respect Jikan rate limits (3 req/sec, 60 req/min)
let requestQueue: (() => void)[] = [];
let isProcessing = false;

const processQueue = () => {
  if (requestQueue.length === 0) {
    isProcessing = false;
    return;
  }
  isProcessing = true;
  const next = requestQueue.shift();
  next?.();
  setTimeout(processQueue, 400); // ~2.5 req/sec to stay safe
};

api.interceptors.request.use((config) => {
  return new Promise((resolve) => {
    requestQueue.push(() => resolve(config));
    if (!isProcessing) processQueue();
  });
});

api.interceptors.response.use(
  (res) => res,
  async (err) => {
    if (err.response?.status === 429) {
      await new Promise((r) => setTimeout(r, 2000));
      return api.request(err.config);
    }
    throw err;
  }
);

export const getTopAnime = async (
  filter: AnimeFilter = 'bypopularity',
  page = 1,
  limit = 20
) => {
  const res = await api.get<ApiResponse<Anime[]>>('/top/anime', {
    params: { filter, page, limit },
  });
  return res.data;
};

export const getSeasonalAnime = async (page = 1) => {
  const res = await api.get<ApiResponse<Anime[]>>('/seasons/now', {
    params: { page, limit: 20 },
  });
  return res.data;
};

export const getUpcomingAnime = async (page = 1) => {
  const res = await api.get<ApiResponse<Anime[]>>('/seasons/upcoming', {
    params: { page, limit: 20 },
  });
  return res.data;
};

export const searchAnime = async (filters: SearchFilters) => {
  const res = await api.get<ApiResponse<Anime[]>>('/anime', {
    params: { ...filters, limit: filters.limit ?? 20, sfw: true },
  });
  return res.data;
};

export const getAnimeById = async (id: number) => {
  const res = await api.get<ApiResponse<Anime>>(`/anime/${id}`);
  return res.data.data;
};

export const getAnimeEpisodes = async (id: number, page = 1) => {
  const res = await api.get<ApiResponse<AnimeEpisode[]>>(
    `/anime/${id}/episodes`,
    { params: { page } }
  );
  return res.data;
};

export const getAnimeCharacters = async (id: number) => {
  const res = await api.get<ApiResponse<AnimeCharacter[]>>(
    `/anime/${id}/characters`
  );
  return res.data.data;
};

export const getAnimeReviews = async (id: number, page = 1) => {
  const res = await api.get<ApiResponse<AnimeReview[]>>(
    `/anime/${id}/reviews`,
    { params: { page } }
  );
  return res.data;
};

export const getAnimeRecommendations = async (id: number) => {
  const res = await api.get<{ data: { entry: Anime; votes: number }[] }>(
    `/anime/${id}/recommendations`
  );
  return res.data.data;
};

export const getRandomAnime = async () => {
  const res = await api.get<ApiResponse<Anime>>('/random/anime');
  return res.data.data;
};

export const getGenres = async () => {
  const res = await api.get<{ data: { mal_id: number; name: string; count: number }[] }>(
    '/genres/anime'
  );
  return res.data.data;
};

export const getAnimeByGenre = async (genreId: number, page = 1) => {
  const res = await api.get<ApiResponse<Anime[]>>('/anime', {
    params: { genres: genreId, page, limit: 20, sfw: true },
  });
  return res.data;
};

export const getSchedule = async (day?: string) => {
  const res = await api.get<ApiResponse<Anime[]>>('/schedules', {
    params: day ? { filter: day } : {},
  });
  return res.data;
};
