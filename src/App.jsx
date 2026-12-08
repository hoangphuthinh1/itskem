import React, { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import Preloader from './components/Preloader';
import Navbar from './components/Navbar';
import LegalModal from './components/LegalModal';
import LandingPage from './pages/LandingPage';
import AuthPage from './pages/AuthPage';
import PlatformPage from './pages/PlatformPage';
import ProfilePage from './pages/ProfilePage';
import EditProfilePage from './pages/EditProfilePage';
import { fetchUserProfile, signOutWithBackend, supabase } from './lib/supabase';

function parseHash() {
  const raw = window.location.hash.replace(/^#/, '') || '/';
  const [pathPart, queryPart] = raw.split('?');
  const path = pathPart.startsWith('/') ? pathPart : `/${pathPart}`;
  const params = new URLSearchParams(queryPart || '');
  return { path, params };
}

export default function App() {
  const [locationState, setLocationState] = useState(parseHash);
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [showPreloader, setShowPreloader] = useState(() => parseHash().path === '/');
  const [legalModal, setLegalModal] = useState(null); // 'privacy' | 'terms' | null

  const navLogoRef = useRef(null);

  const navigate = useCallback((to) => {
    const normalized = to.startsWith('/') ? to : `/${to}`;
    window.location.hash = `#${normalized}`;
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  // Lang nghe thay doi hash route (tuong thich 100% voi GitHub Pages)
  useEffect(() => {
    const onHashChange = () => {
      setLocationState(parseHash());
      window.scrollTo({ top: 0, behavior: 'instant' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Smooth Scroll voi Lenis cho trang Landing Page (hoc tinh than cuon muot tu ellipsus & b-egg)
  useEffect(() => {
    if (locationState.path !== '/') return undefined;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return undefined;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.95
    });

    let rafId;
    const raf = (time) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };
    rafId = window.requestAnimationFrame(raf);

    return () => {
      window.cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, [locationState.path]);

  // Lang nghe phien dang nhap that tu Supabase Backend
  useEffect(() => {
    if (!supabase) {
      setAuthReady(true);
      return undefined;
    }

    let mounted = true;

    const syncSession = async (session) => {
      if (!mounted) return;
      if (session?.user) {
        const profile = (await fetchUserProfile(session.user.id)) || {
          id: session.user.id,
          full_name:
            session.user.user_metadata?.full_name || session.user.email?.split('@')[0] || 'Bạn',
          email: session.user.email,
          role: session.user.user_metadata?.role || 'student'
        };
        if (mounted) setUser(profile);
      } else {
        setUser(null);
      }
      if (mounted) setAuthReady(true);
    };

    supabase.auth.getSession().then(({ data }) => syncSession(data.session));

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      syncSession(session);
    });

    return () => {
      mounted = false;
      listener?.subscription?.unsubscribe();
    };
  }, []);

  const handleLogout = async () => {
    await signOutWithBackend();
    setUser(null);
    navigate('/');
  };

  const { path, params } = locationState;
  const isAuthRoute = path === '/login' || path === '/register';

  // Cap nhat tieu de tab trinh duyet dong bo theo tung trang
  useEffect(() => {
    const titleMap = {
      '/': 'kèm',
      '/login': 'Đăng nhập',
      '/register': 'Đăng ký',
      '/profile': 'Hồ sơ',
      '/profile/edit': 'Chỉnh sửa hồ sơ',
      '/app': 'Trang chủ'
    };
    document.title = titleMap[path] || 'kèm';
  }, [path]);

  return (
    <div className="kem-app-root">
      {showPreloader && (
        <Preloader
          navLogoRef={navLogoRef}
          onDone={() => setShowPreloader(false)}
        />
      )}

      {!isAuthRoute && (
        <Navbar
          route={path}
          navigate={navigate}
          user={user}
          onLogout={handleLogout}
          navLogoRef={navLogoRef}
          hideLogoInitially={showPreloader}
        />
      )}

      {path === '/' && (
        <LandingPage
          user={user}
          navigate={navigate}
          onOpenLegal={(type) => setLegalModal(type)}
        />
      )}

      {path === '/login' && (
        <AuthPage
          mode="login"
          navigate={navigate}
          onAuthSuccess={(profile) => setUser(profile)}
        />
      )}

      {path === '/register' && (
        <AuthPage
          mode="register"
          defaultRole={params.get('role') || 'student'}
          navigate={navigate}
          onAuthSuccess={(profile) => setUser(profile)}
        />
      )}

      {path === '/app' && authReady && (
        <PlatformPage
          user={user}
          navigate={navigate}
          initialTab={params.get('tab') || ''}
        />
      )}

      {path === '/profile' && authReady && (
        <ProfilePage user={user} navigate={navigate} onLogout={handleLogout} />
      )}

      {path === '/profile/edit' && authReady && (
        <EditProfilePage
          user={user}
          navigate={navigate}
          onProfileUpdated={(updated) => setUser(updated)}
        />
      )}

      <LegalModal type={legalModal} onClose={() => setLegalModal(null)} />
    </div>
  );
}
