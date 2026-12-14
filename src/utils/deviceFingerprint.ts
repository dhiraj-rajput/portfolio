const CLIENT_ID_KEY = 'sketchbook_cid';

let cachedClientId: string | null = null;
let cachedDeviceHashPromise: Promise<string> | null = null;

function fallbackClientId(): string {
  return `cid_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}`;
}

function generateClientId(): string {
  return typeof window.crypto?.randomUUID === 'function'
    ? window.crypto.randomUUID()
    : fallbackClientId();
}

/**
 * Persistent anonymous browser ID stored in localStorage (SSG-safe).
 * Uses zero invasive fingerprinting (no Canvas, WebGL, or hardware probing).
 */
export function getOrCreateClientId(): string {
  if (typeof window === 'undefined') return 'ssr-client';
  if (cachedClientId) return cachedClientId;
  try {
    const existing = window.localStorage.getItem(CLIENT_ID_KEY);
    if (existing && /^[a-zA-Z0-9_-]{8,64}$/.test(existing)) {
      cachedClientId = existing;
      return existing;
    }
    const created = generateClientId();
    cachedClientId = created;
    window.localStorage.setItem(CLIENT_ID_KEY, created);
    return created;
  } catch {
    if (!cachedClientId) {
      cachedClientId = generateClientId();
    }
    return cachedClientId;
  }
}

function fnv1aHex(input: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    const c = input.charCodeAt(i);
    h1 ^= c;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= c + i;
    h2 = Math.imul(h2, 0x01000193);
  }
  return `${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0).toString(16).padStart(8, '0')}`;
}

async function computePrivacySafeHash(): Promise<string> {
  if (typeof window === 'undefined') return '0000000000000000';

  const clientId = getOrCreateClientId();
  const payload = `djphantom-sketch-v2:${clientId}`;

  try {
    if (window.crypto?.subtle) {
      const encoded = new TextEncoder().encode(payload);
      const digest = await window.crypto.subtle.digest('SHA-256', encoded);
      return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
    }
  } catch {
    // Fallback below when crypto.subtle is unavailable
  }
  return fnv1aHex(payload);
}

/**
 * Privacy-respecting SHA-256 token derived from the anonymous clientId
 * (rate-limiting and abuse protection are handled server-side by the Worker).
 */
export function getDeviceHash(): Promise<string> {
  if (!cachedDeviceHashPromise) {
    cachedDeviceHashPromise = computePrivacySafeHash();
  }
  return cachedDeviceHashPromise;
}
