import { useCallback, useEffect, useState } from 'react';
import { useSmoothScroll } from '../context/SmoothScrollContext';

export type AppRoute =
  | '/'
  | '/about'
  | '/solutions'
  | '/features'
  | '/pricing'
  | '/download'
  | '/faq'
  | '/contact';

const VALID_ROUTES: AppRoute[] = [
  '/',
  '/about',
  '/solutions',
  '/features',
  '/pricing',
  '/download',
  '/faq',
  '/contact',
];

function normalizePath(rawPath: string): AppRoute {
  const cleaned = rawPath.replace(/\/+$/, '') || '/';
  return (VALID_ROUTES.includes(cleaned as AppRoute) ? cleaned : '/') as AppRoute;
}

export function useRouter() {
  const { scrollToTop } = useSmoothScroll();
  const [currentPath, setCurrentPath] = useState<AppRoute>(() =>
    normalizePath(window.location.pathname)
  );
  const [searchParams, setSearchParams] = useState<URLSearchParams>(
    () => new URLSearchParams(window.location.search)
  );

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(normalizePath(window.location.pathname));
      setSearchParams(new URLSearchParams(window.location.search));
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback(
    (to: string) => {
      const url = new URL(to, window.location.origin);
      const nextPath = normalizePath(url.pathname);
      const fullTarget = `${nextPath}${url.search}`;
      const isRouteChange =
        nextPath !== currentPath || url.search !== window.location.search;

      if (isRouteChange) {
        window.history.pushState({}, '', fullTarget);
        setCurrentPath(nextPath);
        setSearchParams(new URLSearchParams(url.search));
        scrollToTop(true);
        return;
      }

      scrollToTop(false);
    },
    [currentPath, scrollToTop]
  );

  const clearSearch = useCallback(() => {
    if (window.location.search) {
      window.history.replaceState({}, '', currentPath);
      setSearchParams(new URLSearchParams());
    }
  }, [currentPath]);

  return { currentPath, searchParams, navigate, clearSearch };
}
