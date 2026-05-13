import { lazy, Suspense } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import AnimePage from './pages/AnimePage';
import BrowsePage from './pages/BrowsePage';
import SearchPage from './pages/SearchPage';
import { Loader2 } from 'lucide-react';

const WatchPage = lazy(() => import('./pages/WatchPage'));

export default function App() {
  const location = useLocation();
  const isWatchPage = location.pathname.startsWith('/watch/');

  if (isWatchPage) {
    return (
      <Suspense fallback={
        <div className="min-h-screen bg-[#0f0f0f] flex items-center justify-center">
          <Loader2 size={40} className="text-[#f47521] animate-spin" />
        </div>
      }>
        {/* Outer: full-width dark canvas */}
        <div style={{ minHeight: '100vh', background: '#0a0a0a', display: 'flex', justifyContent: 'center' }}>
          {/* Inner: boxed, centered */}
          <div style={{ width: '100%', maxWidth: '1400px', background: '#0f0f0f', boxShadow: '0 0 80px rgba(0,0,0,0.8)', borderLeft: '1px solid rgba(255,255,255,0.04)', borderRight: '1px solid rgba(255,255,255,0.04)' }}>
            <Routes>
              <Route path="/watch/:id" element={<WatchPage />} />
            </Routes>
          </div>
        </div>
      </Suspense>
    );
  }

  return (
    /* Outer: full-width dark canvas */
    <div style={{ minHeight: '100vh', background: '#0a0a0a', display: 'flex', justifyContent: 'center' }}>
      {/* Inner: boxed, centered */}
      <div style={{ width: '100%', maxWidth: '1280px', minHeight: '100vh', background: '#0f0f0f', display: 'flex', flexDirection: 'column', boxShadow: '0 0 80px rgba(0,0,0,0.8)', borderLeft: '1px solid rgba(255,255,255,0.04)', borderRight: '1px solid rgba(255,255,255,0.04)' }}>
        <Navbar />
        <main style={{ flex: 1 }}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/anime/:id" element={<AnimePage />} />
            <Route path="/browse" element={<BrowsePage />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </div>
  );
}

function NotFound() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center flex-col gap-4">
      <h1 className="text-8xl font-black text-[#f47521]">404</h1>
      <p className="text-gray-400 text-xl">Page not found</p>
      <a href="/" className="mt-4 bg-[#f47521] text-white px-8 py-3 rounded-full font-bold hover:bg-[#d4621a] transition-colors">
        Go Home
      </a>
    </div>
  );
}
