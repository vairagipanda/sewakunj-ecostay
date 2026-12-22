import { useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { useSiteStore } from './store';

// Pages
import HomePage from './pages/HomePage';
import RoomsPage from './pages/RoomsPage';
import GalleryPage from './pages/GalleryPage';
import ContactPage from './pages/ContactPage';
import AdminPage from './pages/AdminPage';

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

function App() {
  const { hydrateFromCache, fetchAllData } = useSiteStore();

  useEffect(() => {
    // Hydrate from IndexedDB immediately (0ms perceived latency), then revalidate in background
    void hydrateFromCache().then(() => fetchAllData(false));
  }, [hydrateFromCache, fetchAllData]);

  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/rooms" element={<RoomsPage />} />
        <Route path="/gallery" element={<GalleryPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/admin" element={<AdminPage />} />
      </Routes>
    </>
  );
}

export default App;
