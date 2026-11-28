import { useSyncExternalStore } from 'react';

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-motion'],
  });
  return () => observer.disconnect();
}

export function isMotionReduced(): boolean {
  if (typeof document === 'undefined') return false;
  return document.documentElement.getAttribute('data-motion') === 'reduced';
}

const getServerSnapshot = () => false;

/**
 * Reactively tracks the in-site "Animations: on/off" toggle (`html[data-motion="reduced"]`).
 * Animations are ON by default on every fresh load / refresh.
 */
export function useMotionReduced(): boolean {
  return useSyncExternalStore(subscribe, isMotionReduced, getServerSnapshot);
}
