import { useEffect, useRef } from 'react';
import { useMotionReduced } from '../../hooks/useMotionReduced';
import styles from './ResearchSection.module.css';

/**
 * Auto-playing Video with Intersection Observer:
 * Loads and plays muted only when scrolled near/into view, pauses when out of view
 * or when Animations: off is toggled.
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
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (reduced || paused) {
      video.pause();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            video.play().catch(() => {});
          } else {
            video.pause();
          }
        });
      },
      {
        threshold: 0.25,
      }
    );

    observer.observe(video);
    return () => observer.disconnect();
  }, [reduced, paused]);

  const videoSrc = poster || src.includes('#') ? src : `${src}#t=0.5`;

  return (
    <div className={styles.mediaWrap} onContextMenu={(e) => e.preventDefault()}>
      <div className={styles.videoFrame}>
        <video
          ref={videoRef}
          src={videoSrc}
          poster={poster}
          muted
          playsInline
          loop
          controls
          controlsList="nodownload noplaybackrate"
          disablePictureInPicture
          onContextMenu={(e) => e.preventDefault()}
          preload="metadata"
          aria-label={caption || 'Research demonstration video'}
          className={styles.mediaVideo}
        />
      </div>
      <div className={styles.mediaFooterRow}>
        {caption && <span className={styles.mediaCaption}>{caption}</span>}
        {onExpand && (
          <button
            type="button"
            className={styles.expandMediaBtn}
            onClick={(e) => onExpand(e.currentTarget)}
            aria-label={`Open ${caption || 'demonstration video'} in full-screen viewer`}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <polyline points="15 3 21 3 21 9" />
              <polyline points="9 21 3 21 3 15" />
              <line x1="21" y1="3" x2="14" y2="10" />
              <line x1="3" y1="21" x2="10" y2="14" />
            </svg>
            <span>Expand Video</span>
          </button>
        )}
      </div>
    </div>
  );
}
