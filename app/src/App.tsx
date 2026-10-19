import { Routes, Route, useLocation } from 'react-router';
import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import Home from '@/pages/Home';
import Menu from '@/pages/Menu';
import Shop from '@/pages/Shop';
import About from '@/pages/About';
import Contact from '@/pages/Contact';
import CartDrawer from '@/components/CartDrawer';
import Navbar from '@/sections/Navbar';
import Footer from '@/sections/Footer';
import LoadingScreen from '@/sections/LoadingScreen';
import ScrollToTop from '@/components/ScrollToTop';
import PromotionWindow from '@/components/promotions/PromotionWindow';

const Admin = lazy(() => import('@/pages/Admin'));
const Blog = lazy(() => import('@/pages/Blog'));
const BlogArticle = lazy(() => import('@/pages/BlogArticle'));

function App() {
  const [isLoading, setIsLoading] = useState(() => {
    if (window.location.pathname.startsWith('/admin')) return false;
    try { return !sessionStorage.getItem('ocheto-visited'); } catch { return true; }
  });
  const location = useLocation();
  const isAdmin = location.pathname === '/admin' || location.pathname.startsWith('/admin/');

  const handleLoadingComplete = useCallback(() => {
    setIsLoading(false);
    try { sessionStorage.setItem('ocheto-visited', '1'); } catch { /* The welcome still completes without browser storage. */ }
  }, []);

  useEffect(() => {
    if (!isLoading || isAdmin) return;

    // Inline overflow also protects the welcome from other overlays' no-scroll cleanup.
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.body.classList.add('no-scroll');

    return () => {
      document.body.style.overflow = previousOverflow;
      document.body.classList.remove('no-scroll');
    };
  }, [isLoading, isAdmin]);

  if (isAdmin) return <Suspense fallback={<div className="min-h-screen grid place-items-center bg-ocheto-cream-50 text-ocheto-green-700" role="status">Preparando tu espacio…</div>}><Admin /></Suspense>;

  return (
    <>
      <ScrollToTop />
      {isLoading && <LoadingScreen onComplete={handleLoadingComplete} />}

      <div inert={isLoading} aria-hidden={isLoading ? true : undefined}>
        <Navbar />

        <main className={isLoading ? 'h-screen overflow-hidden' : 'min-h-screen'}>
          <Suspense fallback={<div className="min-h-[70vh] grid place-items-center pt-24" role="status">Preparando tu lectura…</div>}><AnimatePresence mode="wait">
            <Routes location={location} key={location.pathname}>
              <Route path="/" element={<Home />} />
              <Route path="/menu" element={<Menu />} />
              <Route path="/tienda" element={<Shop />} />
              <Route path="/nosotros" element={<About />} />
              <Route path="/contacto" element={<Contact />} />
              <Route path="/blog" element={<Blog />} />
              <Route path="/blog/:slug" element={<BlogArticle />} />
              <Route path="*" element={<Home />} />
            </Routes>
          </AnimatePresence></Suspense>
        </main>

        {!isLoading && <Footer />}

        <CartDrawer />
      </div>
      <PromotionWindow enabled={!isLoading} />
    </>
  );
}

export default App;
