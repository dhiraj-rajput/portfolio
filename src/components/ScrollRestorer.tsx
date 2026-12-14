import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { flutterScrollTo } from '../utils/flutterScroll';

/**
 * Restores scroll position on client-side route transitions:
 * - If a hash is present (e.g. `/#projects`), waits for the target section to
 *   mount and smoothly scrolls to it via `flutterScrollTo`.
 * - Otherwise scrolls immediately to the top of the page.
 */
export function ScrollRestorer() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (typeof window === 'undefined') return;

    if (hash) {
      const targetId = hash.replace(/^#/, '').trim();
      if (!targetId) {
        window.scrollTo(0, 0);
        return;
      }

      let rafId: number | null = null;
      let attempts = 0;
      const maxAttempts = 20;

      const tryScroll = () => {
        const target = document.getElementById(targetId);
        if (target) {
          flutterScrollTo(target);
          return;
        }
        attempts += 1;
        if (attempts < maxAttempts) {
          rafId = requestAnimationFrame(tryScroll);
        }
      };

      rafId = requestAnimationFrame(tryScroll);

      return () => {
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
        }
      };
    }

    window.scrollTo(0, 0);
  }, [pathname, hash]);

  return null;
}
