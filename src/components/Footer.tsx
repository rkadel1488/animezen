import { Link } from 'react-router-dom';
import { Play } from 'lucide-react';

const FOOTER_LINKS = {
  Browse: [
    { label: 'All Anime', href: '/browse' },
    { label: 'Airing Now', href: '/browse?status=airing' },
    { label: 'Movies', href: '/browse?type=movie' },
    { label: 'Top Rated', href: '/browse?filter=bypopularity' },
  ],
  Genres: [
    { label: 'Action', href: '/browse?genre=1' },
    { label: 'Romance', href: '/browse?genre=22' },
    { label: 'Fantasy', href: '/browse?genre=10' },
    { label: 'Sci-Fi', href: '/browse?genre=24' },
  ],
  About: [
    { label: 'About Us', href: '#' },
    { label: 'Contact', href: '#' },
    { label: 'Privacy Policy', href: '#' },
    { label: 'Terms of Service', href: '#' },
  ],
};

export default function Footer() {
  return (
    <footer className="bg-[#0a0a0a] border-t border-white/5 mt-16">
      <div className="max-w-[1400px] mx-auto px-6 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-[#f47521] rounded-lg flex items-center justify-center">
                <Play size={16} fill="white" className="text-white ml-0.5" />
              </div>
              <span className="text-white font-black text-xl tracking-tight">
                ANIME<span className="text-[#f47521]">ZEN</span>
              </span>
            </Link>
            <p className="text-gray-500 text-sm leading-relaxed">
              Your gateway to the best anime. Powered by{' '}
              <a href="https://jikan.moe" target="_blank" rel="noopener noreferrer" className="text-[#f47521] hover:underline">
                Jikan API
              </a>{' '}
              (MyAnimeList data).
            </p>
            <div className="flex gap-3 mt-4">
              <a href="#" className="w-9 h-9 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-gray-400 hover:text-white transition-all text-xs font-bold">
                GH
              </a>
              <a href="#" className="w-9 h-9 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-gray-400 hover:text-white transition-all text-xs font-bold">
                X
              </a>
            </div>
          </div>

          {/* Links */}
          {Object.entries(FOOTER_LINKS).map(([category, links]) => (
            <div key={category}>
              <h4 className="text-white font-bold text-sm mb-4 uppercase tracking-wide">{category}</h4>
              <ul className="space-y-2.5">
                {links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.href}
                      className="text-gray-500 hover:text-[#f47521] text-sm transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-t border-white/5 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-gray-600 text-sm">
            © 2024 AnimeZen. All anime data provided by{' '}
            <a href="https://myanimelist.net" target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-[#f47521] transition-colors">
              MyAnimeList
            </a>.
          </p>
          <p className="text-gray-600 text-xs">
            For educational purposes only. Not affiliated with any streaming service.
          </p>
        </div>
      </div>
    </footer>
  );
}
