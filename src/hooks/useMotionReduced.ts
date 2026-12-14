import { useSyncExternalStore } from 'react';

const MOTION_STORAGE_KEY = 'motion';

function readStoredMotion(): 'reduced' | 'full' | null {
  if (typeof window === 'undefined') return null;
  try {
    const stored = window.localStorage.getItem(MOTION_STORAGE_KEY);
    if (stored === 'reduced' || stored === 'full') return stored;
  } catch {
    // Ignore storage access errors in restricted/private contexts
  }
  return null;
}

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-motion'],
  });

  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === MOTION_STORAGE_KEY) {
      onChange();
    }
  };
  if (typeof window !== 'undefined') {
    window.addEventListener('storage', onStorage);
  }

  return () => {
    observer.disconnect();
    if (typeof window !== 'undefined') {
      window.removeEventListener('storage', onStorage);
    }
  };
}

/**
 * Animations are ON by default for all visitors. Only an explicit opt-out via
 * `html[data-motion="reduced"]` or `localStorage.getItem('motion') === 'reduced'`
 * (toggled in the footer) enables reduced motion.
 */
export function isMotionReduced(): boolean {
  if (typeof document === 'undefined') return false;
  const attr = document.documentElement.getAttribute('data-motion');
  if (attr === 'reduced') return true;
  if (attr === 'full') return false;
  return readStoredMotion() === 'reduced';
}

export function setMotionReduced(reduced: boolean): void {
  if (typeof document === 'undefined') return;
  if (reduced) {
    document.documentElement.setAttribute('data-motion', 'reduced');
    try {
      window.localStorage.setItem(MOTION_STORAGE_KEY, 'reduced');
    } catch {
      // Ignore storage access errors in restricted/private contexts
    }
  } else {
    document.documentElement.removeAttribute('data-motion');
    try {
      window.localStorage.removeItem(MOTION_STORAGE_KEY);
    } catch {
      // Ignore storage access errors in restricted/private contexts
    }
  }
}

export function toggleMotionReduced(): boolean {
  const next = !isMotionReduced();
  setMotionReduced(next);
  return next;
}

const getServerSnapshot = () => false;

/** Reactively tracks whether the user explicitly opted into reduced motion in the footer. */
export function useMotionReduced(): boolean {
  return useSyncExternalStore(subscribe, isMotionReduced, getServerSnapshot);
}
