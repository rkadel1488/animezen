export interface AnimeImage {
  jpg: {
    image_url: string;
    small_image_url: string;
    large_image_url: string;
  };
  webp?: {
    image_url: string;
    small_image_url: string;
    large_image_url: string;
  };
}

export interface AnimeTitle {
  type: string;
  title: string;
}

export interface AnimeGenre {
  mal_id: number;
  type: string;
  name: string;
  url: string;
}

export interface AnimeStudio {
  mal_id: number;
  type: string;
  name: string;
  url: string;
}

export interface AnimeTrailer {
  youtube_id: string | null;
  url: string | null;
  embed_url: string | null;
  images?: {
    image_url: string;
    small_image_url: string;
    medium_image_url: string;
    large_image_url: string;
    maximum_image_url: string;
  };
}

export interface Anime {
  mal_id: number;
  url: string;
  images: AnimeImage;
  trailer: AnimeTrailer;
  approved: boolean;
  titles: AnimeTitle[];
  title: string;
  title_english: string | null;
  title_japanese: string | null;
  type: string;
  source: string;
  episodes: number | null;
  status: string;
  airing: boolean;
  aired: {
    from: string | null;
    to: string | null;
    string: string;
  };
  duration: string;
  rating: string;
  score: number | null;
  scored_by: number | null;
  rank: number | null;
  popularity: number | null;
  members: number | null;
  favorites: number | null;
  synopsis: string | null;
  background: string | null;
  season: string | null;
  year: number | null;
  genres: AnimeGenre[];
  themes: AnimeGenre[];
  studios: AnimeStudio[];
}

export interface AnimeEpisode {
  mal_id: number;
  url: string;
  title: string;
  title_japanese: string;
  title_romanji: string;
  aired: string;
  score: number;
  filler: boolean;
  recap: boolean;
  forum_url: string;
}

export interface AnimeCharacter {
  character: {
    mal_id: number;
    url: string;
    images: AnimeImage;
    name: string;
  };
  role: string;
  voice_actors: {
    person: {
      mal_id: number;
      url: string;
      images: { jpg: { image_url: string } };
      name: string;
    };
    language: string;
  }[];
}

export interface AnimeReview {
  mal_id: number;
  url: string;
  type: string;
  votes: number;
  date: string;
  review: string;
  score: number;
  tags: string[];
  is_spoiler: boolean;
  is_preliminary: boolean;
  user: {
    url: string;
    username: string;
    images: AnimeImage;
  };
}

export interface PaginationData {
  last_visible_page: number;
  has_next_page: boolean;
  current_page: number;
  items: {
    count: number;
    total: number;
    per_page: number;
  };
}

export interface ApiResponse<T> {
  data: T;
  pagination?: PaginationData;
}

export type AnimeFilter = 'airing' | 'upcoming' | 'bypopularity' | 'favorite';
export type AnimeType = 'tv' | 'movie' | 'ova' | 'ona' | 'special';
export type AnimeStatus = 'airing' | 'complete' | 'upcoming';
export type AnimeRating = 'g' | 'pg' | 'pg13' | 'r17' | 'r' | 'rx';

export interface SearchFilters {
  q?: string;
  type?: AnimeType;
  status?: AnimeStatus;
  rating?: AnimeRating;
  genres?: string;
  order_by?: string;
  sort?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}
