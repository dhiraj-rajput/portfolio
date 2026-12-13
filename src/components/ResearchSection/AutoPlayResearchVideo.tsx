import { useMotionReduced } from '../../hooks/useMotionReduced';
import { ResearchVideoPlayer } from './ResearchVideoPlayer';
import styles from './ResearchSection.module.css';

/**
 * Auto-playing Research Video with custom YouTube-style CSS controls:
 * Plays muted only when scrolled into view, pauses when off-screen,
 * when Animations: off is toggled, or when the Lightbox viewer is open.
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
  const videoSrc = poster || src.includes('#') ? src : `${src}#t=0.5`;

  return (
    <div className={styles.mediaWrap} onContextMenu={(e) => e.preventDefault()}>
      <div className={styles.videoFrame}>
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
      {caption && (
        <div className={styles.mediaFooterRow}>
          <span className={styles.mediaCaption}>{caption}</span>
        </div>
      )}
    </div>
  );
}
