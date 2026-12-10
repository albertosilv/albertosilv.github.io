import { useCallback, useEffect, useState } from 'react';

export type RoutePath = '/' | '/experiencia' | '/projetos' | '/servicos' | '/contato';

const VALID_ROUTES: RoutePath[] = ['/', '/experiencia', '/projetos', '/servicos', '/contato'];

function parseHash(): RoutePath {
  if (typeof window === 'undefined') return '/';
  const raw = window.location.hash.replace(/^#/, '') || '/';
  const normalized = raw.startsWith('/') ? raw : `/${raw}`;
  return VALID_ROUTES.includes(normalized as RoutePath) ? (normalized as RoutePath) : '/';
}

export function useHashRoute() {
  const [route, setRoute] = useState<RoutePath>(parseHash);

  useEffect(() => {
    function handleHashChange() {
      setRoute(parseHash());
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigate = useCallback((to: RoutePath) => {
    const targetHash = to === '/' ? '#/' : `#${to}`;
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    setRoute(to);
  }, []);

  return { route, navigate };
}
