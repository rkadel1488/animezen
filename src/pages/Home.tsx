import { useQueries } from '@tanstack/react-query';
import HeroBanner from '../components/HeroBanner';
import AnimeRow from '../components/AnimeRow';
import { getTopAnime, getSeasonalAnime, getUpcomingAnime } from '../api/jikan';

export default function Home() {
  const [trending, popular, seasonal, upcoming, movies] = useQueries({
    queries: [
      {
        queryKey: ['top', 'airing'],
        queryFn: () => getTopAnime('airing', 1, 15),
        staleTime: 5 * 60 * 1000,
      },
      {
        queryKey: ['top', 'bypopularity'],
        queryFn: () => getTopAnime('bypopularity', 1, 20),
        staleTime: 10 * 60 * 1000,
      },
      {
        queryKey: ['seasonal'],
        queryFn: () => getSeasonalAnime(1),
        staleTime: 10 * 60 * 1000,
      },
      {
        queryKey: ['upcoming'],
        queryFn: () => getUpcomingAnime(1),
        staleTime: 10 * 60 * 1000,
      },
      {
        queryKey: ['top', 'favorite'],
        queryFn: () => getTopAnime('favorite', 1, 20),
        staleTime: 10 * 60 * 1000,
      },
    ],
  });

  const heroAnime = trending.data?.data ?? [];
  const popularAnime = popular.data?.data ?? [];
  const seasonalAnime = seasonal.data?.data ?? [];
  const upcomingAnime = upcoming.data?.data ?? [];
  const favAnime = movies.data?.data ?? [];

  return (
    <div className="min-h-screen bg-[#0f0f0f]">
      {/* Hero Banner */}
      <HeroBanner anime={heroAnime} loading={trending.isLoading} />

      {/* Content rows */}
      <div className="relative z-10 -mt-8">
        <AnimeRow
          title="Currently Airing"
          anime={heroAnime}
          loading={trending.isLoading}
          viewAllHref="/browse?status=airing"
          cardSize="md"
        />

        <AnimeRow
          title="This Season"
          anime={seasonalAnime}
          loading={seasonal.isLoading}
          viewAllHref="/browse?filter=seasonal"
          showGenres
        />

        <AnimeRow
          title="Most Popular"
          anime={popularAnime}
          loading={popular.isLoading}
          viewAllHref="/browse?filter=bypopularity"
          showRank
          cardSize="lg"
        />

        <AnimeRow
          title="Coming Soon"
          anime={upcomingAnime}
          loading={upcoming.isLoading}
          viewAllHref="/browse?status=upcoming"
          cardSize="sm"
        />

        <AnimeRow
          title="All-Time Favorites"
          anime={favAnime}
          loading={movies.isLoading}
          viewAllHref="/browse?filter=favorite"
          showGenres
        />
      </div>

      {/* Genre Quick Links */}
      <GenreSection />
    </div>
  );
}

const FEATURED_GENRES = [
  { id: 1, name: 'Action', emoji: '⚔️', color: 'from-red-900/50 to-red-800/20 border-red-800/50' },
  { id: 22, name: 'Romance', emoji: '💝', color: 'from-pink-900/50 to-pink-800/20 border-pink-800/50' },
  { id: 10, name: 'Fantasy', emoji: '🔮', color: 'from-blue-900/50 to-blue-800/20 border-blue-800/50' },
  { id: 24, name: 'Sci-Fi', emoji: '🚀', color: 'from-cyan-900/50 to-cyan-800/20 border-cyan-800/50' },
  { id: 4, name: 'Comedy', emoji: '😂', color: 'from-yellow-900/50 to-yellow-800/20 border-yellow-800/50' },
  { id: 7, name: 'Mystery', emoji: '🔍', color: 'from-purple-900/50 to-purple-800/20 border-purple-800/50' },
  { id: 8, name: 'Drama', emoji: '🎭', color: 'from-orange-900/50 to-orange-800/20 border-orange-800/50' },
  { id: 37, name: 'Supernatural', emoji: '👻', color: 'from-violet-900/50 to-violet-800/20 border-violet-800/50' },
];

function GenreSection() {
  return (
    <section className="py-10 px-6 sm:px-8 lg:px-16">
      <h2 className="text-white text-xl font-bold flex items-center gap-3 mb-6">
        <span className="w-1 h-6 bg-[#f47521] rounded-full inline-block" />
        Browse by Genre
      </h2>
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
        {FEATURED_GENRES.map((genre) => (
          <a
            key={genre.id}
            href={`/browse?genre=${genre.id}`}
            className={`bg-gradient-to-br ${genre.color} border rounded-xl p-4 text-center hover:scale-105 transition-all duration-200 cursor-pointer group`}
          >
            <div className="text-2xl mb-2">{genre.emoji}</div>
            <div className="text-white text-sm font-semibold group-hover:text-[#f47521] transition-colors">
              {genre.name}
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
