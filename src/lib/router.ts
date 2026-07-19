import { useEffect, useState, useCallback } from 'react';

// Minimal hash-based router. Routes are defined in src/lib/routes.tsx.
// Path format: #/tournaments/abc  ->  path = "/tournaments/abc"

export function useHashRoute() {
  const [path, setPath] = useState(() => normalize(window.location.hash));

  useEffect(() => {
    const onHash = () => setPath(normalize(window.location.hash));
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const navigate = useCallback((to: string) => {
    const target = to.startsWith('#') ? to : `#${to.startsWith('/') ? to : `/${to}`}`;
    if (window.location.hash === target) {
      // force re-render even if same hash
      setPath(normalize(target));
    } else {
      window.location.hash = target;
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  return { path, navigate };
}

function normalize(hash: string): string {
  if (!hash || hash === '#') return '/';
  const stripped = hash.replace(/^#/, '');
  return stripped.startsWith('/') ? stripped : `/${stripped}`;
}

export function matchRoute(pattern: string, path: string): Record<string, string> | null {
  const pParts = pattern.split('/').filter(Boolean);
  const xParts = path.split('/').filter(Boolean);
  if (pParts.length !== xParts.length) return null;
  const params: Record<string, string> = {};
  for (let i = 0; i < pParts.length; i++) {
    const p = pParts[i];
    const x = xParts[i];
    if (p.startsWith(':')) {
      params[p.slice(1)] = decodeURIComponent(x);
    } else if (p !== x) {
      return null;
    }
  }
  return params;
}
