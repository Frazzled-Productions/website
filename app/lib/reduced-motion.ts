import { useSyncExternalStore } from 'react';

// Whether the visitor's system asks for reduced motion (website #68). The server and the first
// client render assume it does not, then React re-renders with the real answer, with no hydration
// mismatch. It follows a change made while the page is open.

export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

function subscribe(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION_QUERY);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

export function useReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(REDUCED_MOTION_QUERY).matches,
    () => false,
  );
}
