export const formatScore = (score: number | null): string => {
  if (!score) return 'N/A';
  return score.toFixed(1);
};

export const formatNumber = (num: number | null): string => {
  if (!num) return '0';
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`;
  return num.toString();
};

export const getImageUrl = (images: { jpg: { large_image_url: string; image_url: string } }): string => {
  return images.jpg.large_image_url || images.jpg.image_url;
};

export const truncate = (text: string | null, length: number): string => {
  if (!text) return '';
  return text.length > length ? `${text.slice(0, length)}...` : text;
};

export const getStatusColor = (status: string): string => {
  switch (status) {
    case 'Currently Airing': return 'text-green-400';
    case 'Finished Airing': return 'text-gray-400';
    case 'Not yet aired': return 'text-yellow-400';
    default: return 'text-gray-400';
  }
};

export const getRatingBadge = (rating: string | null): { label: string; color: string } => {
  switch (rating) {
    case 'G - All Ages': return { label: 'G', color: 'bg-green-600' };
    case 'PG - Children': return { label: 'PG', color: 'bg-blue-600' };
    case 'PG-13 - Teens 13 or older': return { label: 'PG-13', color: 'bg-yellow-600' };
    case 'R - 17+ (violence & profanity)': return { label: 'R-17', color: 'bg-orange-600' };
    case 'R+ - Mild Nudity': return { label: 'R+', color: 'bg-red-600' };
    default: return { label: 'N/A', color: 'bg-gray-600' };
  }
};

export const scoreToStars = (score: number | null): number[] => {
  if (!score) return [0, 0, 0, 0, 0];
  const stars = score / 2;
  return Array.from({ length: 5 }, (_, i) => {
    if (i + 1 <= Math.floor(stars)) return 1;
    if (i < stars) return 0.5;
    return 0;
  });
};

export const GENRE_COLORS: Record<string, string> = {
  Action: 'bg-red-900/30 text-red-400 border-red-800',
  Adventure: 'bg-green-900/30 text-green-400 border-green-800',
  Comedy: 'bg-yellow-900/30 text-yellow-400 border-yellow-800',
  Drama: 'bg-purple-900/30 text-purple-400 border-purple-800',
  Fantasy: 'bg-blue-900/30 text-blue-400 border-blue-800',
  Horror: 'bg-gray-900/30 text-gray-400 border-gray-700',
  Mystery: 'bg-indigo-900/30 text-indigo-400 border-indigo-800',
  Romance: 'bg-pink-900/30 text-pink-400 border-pink-800',
  'Sci-Fi': 'bg-cyan-900/30 text-cyan-400 border-cyan-800',
  'Slice of Life': 'bg-lime-900/30 text-lime-400 border-lime-800',
  Sports: 'bg-orange-900/30 text-orange-400 border-orange-800',
  Supernatural: 'bg-violet-900/30 text-violet-400 border-violet-800',
  Thriller: 'bg-rose-900/30 text-rose-400 border-rose-800',
};

export const getGenreColor = (genre: string): string => {
  return GENRE_COLORS[genre] || 'bg-orange-900/30 text-orange-400 border-orange-800';
};
