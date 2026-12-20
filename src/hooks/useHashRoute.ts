import { useCallback, useEffect, useState } from 'react';

export type RoutePath =
  | '/'
  | '/experiencia'
  | '/projetos'
  | '/servicos'
  | '/contato'
  | '/demo/buffet'
  | '/demo/odonto'
  | '/demo/vet'
  | '/demo/barbearia'
  | '/demo/juridico'
  | '/demo/imobiliaria'
  | '/demo/restaurante'
  | '/demo/escola'
  | '/demo/estetica'
  | '/demo/ecommerce'
  | '/demo/app-delivery'
  | '/demo/app-fidelidade'
  | '/prospeccao';

const VALID_ROUTES: RoutePath[] = [
  '/',
  '/experiencia',
  '/projetos',
  '/servicos',
  '/contato',
  '/demo/buffet',
  '/demo/odonto',
  '/demo/vet',
  '/demo/barbearia',
  '/demo/juridico',
  '/demo/imobiliaria',
  '/demo/restaurante',
  '/demo/escola',
  '/demo/estetica',
  '/demo/ecommerce',
  '/demo/app-delivery',
  '/demo/app-fidelidade',
  '/prospeccao',
];

interface ParsedHash {
  route: RoutePath;
  params: URLSearchParams;
}

function parseHash(): ParsedHash {
  if (typeof window === 'undefined') {
    return { route: '/', params: new URLSearchParams() };
  }
  const raw = window.location.hash.replace(/^#/, '') || '/';
  const [rawPath, rawQuery = ''] = raw.split('?');
  const normalized = rawPath.startsWith('/') ? rawPath : `/${rawPath}`;
  const route = VALID_ROUTES.includes(normalized as RoutePath)
    ? (normalized as RoutePath)
    : '/';
  return { route, params: new URLSearchParams(rawQuery) };
}

export function isDemoRoute(route: RoutePath): boolean {
  return route.startsWith('/demo/');
}

export function useHashRoute() {
  const [state, setState] = useState<ParsedHash>(parseHash);

  useEffect(() => {
    function handleHashChange() {
      setState(parseHash());
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigate = useCallback((to: RoutePath, query?: Record<string, string>) => {
    let targetHash = to === '/' ? '#/' : `#${to}`;
    if (query) {
      const qs = new URLSearchParams(
        Object.entries(query).filter(([, v]) => v.trim() !== ''),
      ).toString();
      if (qs) targetHash += `?${qs}`;
    }
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    setState(parseHash());
  }, []);

  return { route: state.route, params: state.params, navigate };
}
