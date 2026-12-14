import { useEffect, useRef, useState } from 'react';
import { useMotionReduced } from '../../hooks/useMotionReduced';
import { ResearchVideoPlayer } from './ResearchVideoPlayer';
import styles from './ResearchSection.module.css';

const VIDEO_WIDTH = 636;
const VIDEO_HEIGHT = 848;

/**
 * Auto-playing Research Video with custom YouTube-style CSS controls:
 * Defers mounting/loading the video element until within 250px of the viewport
 * (avoiding early 1.92 MB network contention on initial page load) while reserving
 * the exact 636x848 aspect ratio to prevent CLS. Plays muted only when scrolled
 * into view, and pauses when off-screen, when Animations: off is toggled, or when
 * the Lightbox viewer is open.
 */
export function AutoPlayResearchVideo({
  src,
  poster,
  caption,
  paused,
  onExpand,
}: {
  src: string;
  poster?: string;
  caption?: string;
  paused?: boolean;
  onExpand?: (opener: HTMLElement) => void;
}) {
  const reduced = useMotionReduced();
  const frameRef = useRef<HTMLDivElement>(null);
  const [shouldLoad, setShouldLoad] = useState(false);
  const videoSrc = poster || src.includes('#') ? src : `${src}#t=0.5`;

  useEffect(() => {
    if (shouldLoad) return;
    const el = frameRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setShouldLoad(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoad(true);
          observer.disconnect();
        }
      },
      { rootMargin: '250px' },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [shouldLoad]);

  return (
    <div className={styles.mediaWrap} onContextMenu={(e) => e.preventDefault()}>
      <div ref={frameRef} className={styles.videoFrame}>
        {shouldLoad ? (
          <div
            style={{
              width: '100%',
              maxWidth: 360,
              aspectRatio: `${VIDEO_WIDTH} / ${VIDEO_HEIGHT}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <ResearchVideoPlayer
              src={videoSrc}
              poster={poster}
              ariaLabel={caption || 'Research demonstration video'}
              autoPlayInView
              defaultMuted
              externalPaused={reduced || Boolean(paused)}
              variant="inline"
              onExpand={onExpand}
            />
          </div>
        ) : (
          <div
            role="img"
            aria-label={caption || 'Research demonstration video'}
            style={{
              width: '100%',
              maxWidth: 360,
              aspectRatio: `${VIDEO_WIDTH} / ${VIDEO_HEIGHT}`,
              borderRadius: 10,
              background: '#0a0a0c',
              overflow: 'hidden',
            }}
          >
            {poster && (
              <img
                src={poster}
                alt=""
                width={VIDEO_WIDTH}
                height={VIDEO_HEIGHT}
                loading="lazy"
                decoding="async"
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            )}
          </div>
        )}
      </div>
      {caption && (
        <div className={styles.mediaFooterRow}>
          <span className={styles.mediaCaption}>{caption}</span>
        </div>
      )}
    </div>
  );
}
