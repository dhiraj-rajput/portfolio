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
}: {
  src: string;
  poster?: string;
  caption?: string;
}) {
  const reduced = useMotionReduced();
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (reduced) {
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
  }, [reduced]);

  const videoSrc = poster || src.includes('#') ? src : `${src}#t=0.5`;

  return (
    <div className={styles.mediaWrap} onContextMenu={(e) => e.preventDefault()}>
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
      {caption && <span className={styles.mediaCaption}>{caption}</span>}
    </div>
  );
}
