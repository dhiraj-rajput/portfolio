import { useCallback, useEffect, useRef, useState } from 'react';
import { getDeviceHash, getOrCreateClientId } from '../utils/deviceFingerprint';

const LIKED_STORAGE_KEY = 'sketchbook_liked';
const COUNTS_STORAGE_KEY = 'sketchbook_counts';

const rawApiBase = (import.meta.env.VITE_LIKES_API_URL as string | undefined)?.trim() ?? '';
const API_BASE = rawApiBase.replace(/\/+$/, '');

type BoolMap = Record<string, boolean>;
type CountMap = Record<string, number>;

function readStorageMap<T>(key: string): T | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function writeStorageMap(key: string, value: unknown): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

export interface ArtLikesState {
  counts: CountMap;
  liked: BoolMap;
  pending: BoolMap;
  toggleLike: (pieceId: string) => void;
}

export function useArtLikes(enabled: boolean): ArtLikesState {
  const [counts, setCounts] = useState<CountMap>({});
  const [liked, setLiked] = useState<BoolMap>({});
  const [pending, setPending] = useState<BoolMap>({});

  const likedRef = useRef(liked);
  const countsRef = useRef(counts);
  const pendingRef = useRef(pending);
  const mutatedPiecesRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    likedRef.current = liked;
  }, [liked]);

  useEffect(() => {
    countsRef.current = counts;
  }, [counts]);

  useEffect(() => {
    pendingRef.current = pending;
  }, [pending]);

  useEffect(() => {
    if (!enabled) return;
    let alive = true;

    async function syncLikes() {
      const localLiked = readStorageMap<BoolMap>(LIKED_STORAGE_KEY) ?? {};
      const localCounts = readStorageMap<CountMap>(COUNTS_STORAGE_KEY) ?? {};
      if (!alive) return;

      const initialLiked: BoolMap = { ...localLiked };
      for (const pieceId of mutatedPiecesRef.current) {
        if (likedRef.current[pieceId]) initialLiked[pieceId] = true;
        else delete initialLiked[pieceId];
      }
      likedRef.current = initialLiked;
      setLiked(initialLiked);

      const initialCounts: CountMap = { ...localCounts };
      for (const pieceId of mutatedPiecesRef.current) {
        if (pieceId in countsRef.current) {
          initialCounts[pieceId] = countsRef.current[pieceId];
        }
      }
      countsRef.current = initialCounts;
      setCounts(initialCounts);

      if (!API_BASE) {
        return;
      }

      try {
        const clientId = getOrCreateClientId();
        const deviceHash = await getDeviceHash();
        const res = await fetch(
          `${API_BASE}/likes?cid=${encodeURIComponent(clientId)}&did=${encodeURIComponent(deviceHash)}`,
          { method: 'GET', cache: 'no-store' },
        );
        if (!res.ok || !alive) return;
        const data = (await res.json()) as { counts?: CountMap; liked?: BoolMap };
        if (!alive) return;

        if (data.counts) {
          const mergedCounts: CountMap = { ...data.counts };
          for (const pieceId of mutatedPiecesRef.current) {
            if (pieceId in countsRef.current) {
              mergedCounts[pieceId] = countsRef.current[pieceId];
            }
          }
          for (const pieceId of Object.keys(pendingRef.current)) {
            if (pendingRef.current[pieceId] && pieceId in countsRef.current) {
              mergedCounts[pieceId] = countsRef.current[pieceId];
            }
          }
          countsRef.current = mergedCounts;
          setCounts(mergedCounts);
          writeStorageMap(COUNTS_STORAGE_KEY, mergedCounts);
        }
        if (data.liked) {
          const mergedLiked: BoolMap = { ...data.liked };
          for (const pieceId of mutatedPiecesRef.current) {
            if (likedRef.current[pieceId]) mergedLiked[pieceId] = true;
            else delete mergedLiked[pieceId];
          }
          for (const pieceId of Object.keys(pendingRef.current)) {
            if (pendingRef.current[pieceId]) {
              if (likedRef.current[pieceId]) mergedLiked[pieceId] = true;
              else delete mergedLiked[pieceId];
            }
          }
          likedRef.current = mergedLiked;
          setLiked(mergedLiked);
          writeStorageMap(LIKED_STORAGE_KEY, mergedLiked);
        }
      } catch {
        // Keep locally cached counts and liked state if offline or API temporarily unreachable
      }
    }

    void syncLikes();
    return () => {
      alive = false;
    };
  }, [enabled]);

  const toggleLike = useCallback((pieceId: string) => {
    if (pendingRef.current[pieceId]) return;

    mutatedPiecesRef.current.add(pieceId);

    const prevLiked = Boolean(likedRef.current[pieceId]);
    const prevCount = countsRef.current[pieceId] ?? 0;
    const nextLiked = !prevLiked;
    const optimisticCount = Math.max(0, prevCount + (nextLiked ? 1 : -1));

    const nextLikedMap: BoolMap = { ...likedRef.current, [pieceId]: nextLiked };
    if (!nextLiked) delete nextLikedMap[pieceId];
    const nextCountsMap: CountMap = { ...countsRef.current, [pieceId]: optimisticCount };

    likedRef.current = nextLikedMap;
    countsRef.current = nextCountsMap;
    pendingRef.current = { ...pendingRef.current, [pieceId]: true };

    setLiked(nextLikedMap);
    setCounts(nextCountsMap);
    setPending((p) => ({ ...p, [pieceId]: true }));
    writeStorageMap(LIKED_STORAGE_KEY, nextLikedMap);

    if (!API_BASE) {
      writeStorageMap(COUNTS_STORAGE_KEY, nextCountsMap);
      pendingRef.current = { ...pendingRef.current, [pieceId]: false };
      setPending((p) => ({ ...p, [pieceId]: false }));
      return;
    }

    void (async () => {
      try {
        const clientId = getOrCreateClientId();
        const deviceHash = await getDeviceHash();
        const res = await fetch(`${API_BASE}/likes/${encodeURIComponent(pieceId)}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: nextLiked ? 'like' : 'unlike',
            clientId,
            deviceHash,
          }),
        });

        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }

        const data = (await res.json()) as { count?: number; liked?: boolean };
        const authoritativeLiked = typeof data.liked === 'boolean' ? data.liked : nextLiked;
        const authoritativeCount =
          typeof data.count === 'number' ? Math.max(0, data.count) : optimisticCount;

        const syncedLiked: BoolMap = { ...likedRef.current, [pieceId]: authoritativeLiked };
        if (!authoritativeLiked) delete syncedLiked[pieceId];
        likedRef.current = syncedLiked;

        const syncedCounts: CountMap = { ...countsRef.current, [pieceId]: authoritativeCount };
        countsRef.current = syncedCounts;

        setLiked((prev) => {
          const updated = { ...prev, [pieceId]: authoritativeLiked };
          if (!authoritativeLiked) delete updated[pieceId];
          writeStorageMap(LIKED_STORAGE_KEY, updated);
          return updated;
        });
        setCounts((prev) => {
          const updated = { ...prev, [pieceId]: authoritativeCount };
          writeStorageMap(COUNTS_STORAGE_KEY, updated);
          return updated;
        });
      } catch {
        // Rollback optimistic update on failure
        const restoredLiked: BoolMap = { ...likedRef.current, [pieceId]: prevLiked };
        if (!prevLiked) delete restoredLiked[pieceId];
        likedRef.current = restoredLiked;

        const restoredCounts: CountMap = { ...countsRef.current, [pieceId]: prevCount };
        countsRef.current = restoredCounts;

        setLiked((prev) => {
          const restored = { ...prev, [pieceId]: prevLiked };
          if (!prevLiked) delete restored[pieceId];
          writeStorageMap(LIKED_STORAGE_KEY, restored);
          return restored;
        });
        setCounts((prev) => {
          const restored = { ...prev, [pieceId]: prevCount };
          writeStorageMap(COUNTS_STORAGE_KEY, restored);
          return restored;
        });
      } finally {
        pendingRef.current = { ...pendingRef.current, [pieceId]: false };
        setPending((p) => ({ ...p, [pieceId]: false }));
      }
    })();
  }, []);

  return { counts, liked, pending, toggleLike };
}
