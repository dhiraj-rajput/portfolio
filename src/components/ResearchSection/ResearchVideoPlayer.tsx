import { useCallback, useEffect, useRef, useState } from 'react';
import styles from './ResearchVideoPlayer.module.css';

interface ResearchVideoPlayerProps {
  src: string;
  poster?: string;
  ariaLabel: string;
  autoPlayInView?: boolean;
  autoPlay?: boolean;
  defaultMuted?: boolean;
  externalPaused?: boolean;
  variant: 'inline' | 'lightbox';
  onExpand?: (opener: HTMLElement) => void;
}

const SPEED_STEPS = [1, 1.25, 1.5, 2, 0.75] as const;

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const total = Math.floor(sec);
  const mins = Math.floor(total / 60);
  const rem = total % 60;
  return `${mins}:${rem.toString().padStart(2, '0')}`;
}

/**
 * Custom CSS YouTube-style HTML5 video player with zero native browser controls:
 * - Scrubbable YouTube progress bar (buffered + played + hover thumb + pointer drag)
 * - Click-to-toggle play/pause with subtle center flash indicator
 * - Mute/unmute + smooth volume slider, tabular time readout, speed cycle, expand & fullscreen
 */
export function ResearchVideoPlayer({
  src,
  poster,
  ariaLabel,
  autoPlayInView = false,
  autoPlay = false,
  defaultMuted = true,
  externalPaused = false,
  variant,
  onExpand,
}: ResearchVideoPlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const flashTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const userPausedRef = useRef(false);
  const isScrubbingRef = useRef(false);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(defaultMuted);
  const [volume, setVolume] = useState(defaultMuted ? 0 : 1);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [bufferedEnd, setBufferedEnd] = useState(0);
  const [speedIdx, setSpeedIdx] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(true);
  const [flashIcon, setFlashIcon] = useState<'play' | 'pause' | null>(null);

  const scheduleHideControls = useCallback(() => {
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    hideTimerRef.current = setTimeout(() => {
      const v = videoRef.current;
      if (v && !v.paused && !isScrubbingRef.current) {
        setControlsVisible(false);
      }
    }, 2400);
  }, []);

  const revealControls = useCallback(() => {
    setControlsVisible(true);
    scheduleHideControls();
  }, [scheduleHideControls]);

  useEffect(() => {
    return () => {
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
      if (flashTimerRef.current) clearTimeout(flashTimerRef.current);
    };
  }, []);

  // Auto-play on mount (lightbox) or in-view (inline card)
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (externalPaused) {
      video.pause();
      return;
    }

    if (autoPlay) {
      video.play().catch(() => {});
      return;
    }

    if (!autoPlayInView) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            if (!userPausedRef.current) {
              video.play().catch(() => {});
            }
          } else {
            video.pause();
          }
        }
      },
      { threshold: 0.25 },
    );

    observer.observe(video);
    return () => observer.disconnect();
  }, [autoPlay, autoPlayInView, externalPaused]);

  // Track fullscreen state
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(document.fullscreenElement === containerRef.current);
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const triggerFlash = useCallback((kind: 'play' | 'pause') => {
    if (flashTimerRef.current) clearTimeout(flashTimerRef.current);
    setFlashIcon(kind);
    flashTimerRef.current = setTimeout(() => {
      flashTimerRef.current = null;
      setFlashIcon((cur) => (cur === kind ? null : cur));
    }, 450);
  }, []);

  const togglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      userPausedRef.current = false;
      video.play().catch(() => {});
      triggerFlash('play');
      revealControls();
    } else {
      userPausedRef.current = true;
      video.pause();
      triggerFlash('pause');
      setControlsVisible(true);
    }
  }, [revealControls, triggerFlash]);

  const toggleMute = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.muted || video.volume === 0) {
      video.muted = false;
      const nextVol = volume > 0.05 ? volume : 0.85;
      video.volume = nextVol;
      setIsMuted(false);
      setVolume(nextVol);
    } else {
      video.muted = true;
      setIsMuted(true);
    }
    revealControls();
  }, [revealControls, volume]);

  const handleVolumeChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const video = videoRef.current;
      if (!video) return;
      const next = parseFloat(e.target.value);
      video.volume = next;
      video.muted = next === 0;
      setVolume(next);
      setIsMuted(next === 0);
      revealControls();
    },
    [revealControls],
  );

  const cycleSpeed = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    const nextIdx = (speedIdx + 1) % SPEED_STEPS.length;
    video.playbackRate = SPEED_STEPS[nextIdx];
    setSpeedIdx(nextIdx);
    revealControls();
  }, [revealControls, speedIdx]);

  const toggleFullscreen = useCallback(() => {
    const el = containerRef.current;
    const video = videoRef.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
    if (!el) return;
    if (document.fullscreenElement === el) {
      document.exitFullscreen().catch(() => {});
    } else if (el.requestFullscreen) {
      el.requestFullscreen().catch(() => {
        video?.webkitEnterFullscreen?.();
      });
    } else if (video?.webkitEnterFullscreen) {
      video.webkitEnterFullscreen();
    }
    revealControls();
  }, [revealControls]);

  const seekToClientX = useCallback((clientX: number) => {
    const video = videoRef.current;
    const track = progressRef.current;
    if (!video || !track || !Number.isFinite(video.duration) || video.duration <= 0) return;
    const rect = track.getBoundingClientRect();
    const frac = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    video.currentTime = frac * video.duration;
    setCurrentTime(video.currentTime);
  }, []);

  const handleProgressPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    isScrubbingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    seekToClientX(e.clientX);
    setControlsVisible(true);
  };

  const handleProgressPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isScrubbingRef.current) return;
    e.stopPropagation();
    seekToClientX(e.clientX);
  };

  const handleProgressPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isScrubbingRef.current) return;
    e.stopPropagation();
    isScrubbingRef.current = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    scheduleHideControls();
  };

  const handleProgressKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const video = videoRef.current;
    if (!video || !Number.isFinite(video.duration) || video.duration <= 0) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      e.stopPropagation();
      video.currentTime = Math.min(video.duration, video.currentTime + 5);
      setCurrentTime(video.currentTime);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      e.stopPropagation();
      video.currentTime = Math.max(0, video.currentTime - 5);
      setCurrentTime(video.currentTime);
    } else if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      e.stopPropagation();
      togglePlay();
    }
  };

  const playedPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;
  const bufferedPct = duration > 0 ? Math.min(100, (bufferedEnd / duration) * 100) : 0;
  const showBar = controlsVisible || !isPlaying;

  return (
    <div
      ref={containerRef}
      data-video-player=""
      className={`${styles.player} ${variant === 'lightbox' ? styles.playerLightbox : styles.playerInline} ${showBar ? styles.controlsShown : ''}`}
      onMouseMove={revealControls}
      onMouseLeave={() => {
        if (isPlaying && !isScrubbingRef.current) setControlsVisible(false);
      }}
      onContextMenu={(e) => e.preventDefault()}
    >
      <video
        ref={videoRef}
        src={src}
        poster={poster}
        muted={isMuted}
        playsInline
        loop
        disablePictureInPicture
        preload="metadata"
        aria-label={ariaLabel}
        className={`${styles.video} ${variant === 'lightbox' ? styles.videoLightbox : styles.videoInline}`}
        onClick={togglePlay}
        onPlay={() => {
          setIsPlaying(true);
          scheduleHideControls();
        }}
        onPause={() => {
          setIsPlaying(false);
          setControlsVisible(true);
        }}
        onLoadedMetadata={(e) => {
          const v = e.currentTarget;
          if (Number.isFinite(v.duration)) setDuration(v.duration);
        }}
        onTimeUpdate={(e) => {
          const v = e.currentTarget;
          setCurrentTime(v.currentTime);
          if (v.buffered.length > 0) {
            setBufferedEnd(v.buffered.end(v.buffered.length - 1));
          }
        }}
        onProgress={(e) => {
          const v = e.currentTarget;
          if (v.buffered.length > 0) {
            setBufferedEnd(v.buffered.end(v.buffered.length - 1));
          }
        }}
      />

      {/* Big center Play overlay when paused (YouTube-style) */}
      {!isPlaying && !flashIcon && (
        <button
          type="button"
          className={styles.centerPlayBtn}
          onClick={togglePlay}
          aria-label="Play video"
        >
          <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <polygon points="6 4 20 12 6 20 6 4" />
          </svg>
        </button>
      )}

      {/* Brief play/pause flash indicator */}
      {flashIcon && (
        <div className={styles.flashBadge} aria-hidden="true">
          {flashIcon === 'play' ? (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
              <polygon points="6 4 20 12 6 20 6 4" />
            </svg>
          ) : (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
              <rect x="6" y="4" width="4" height="16" rx="1" />
              <rect x="14" y="4" width="4" height="16" rx="1" />
            </svg>
          )}
        </div>
      )}

      {/* YouTube-style Bottom Gradient Control Chrome */}
      <div className={styles.chrome} onClick={(e) => e.stopPropagation()}>
        {/* Scrubbable Progress Bar */}
        <div
          ref={progressRef}
          className={styles.progressHit}
          role="slider"
          tabIndex={0}
          aria-label="Seek video timeline"
          aria-valuemin={0}
          aria-valuemax={Math.round(duration)}
          aria-valuenow={Math.round(currentTime)}
          aria-valuetext={`${formatTime(currentTime)} of ${formatTime(duration)}`}
          onPointerDown={handleProgressPointerDown}
          onPointerMove={handleProgressPointerMove}
          onPointerUp={handleProgressPointerUp}
          onPointerCancel={handleProgressPointerUp}
          onKeyDown={handleProgressKeyDown}
        >
          <div className={styles.progressTrack}>
            <div className={styles.progressBuffered} style={{ width: `${bufferedPct}%` }} />
            <div className={styles.progressPlayed} style={{ width: `${playedPct}%` }} />
            <div className={styles.progressThumb} style={{ left: `${playedPct}%` }} />
          </div>
        </div>

        {/* Control Buttons Row */}
        <div className={styles.controlsRow}>
          <div className={styles.leftGroup}>
            <button
              type="button"
              className={styles.iconBtn}
              onClick={togglePlay}
              aria-label={isPlaying ? 'Pause video' : 'Play video'}
              title={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <rect x="6" y="4" width="4" height="16" rx="1" />
                  <rect x="14" y="4" width="4" height="16" rx="1" />
                </svg>
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <polygon points="6 4 20 12 6 20 6 4" />
                </svg>
              )}
            </button>

            <div className={styles.volumeGroup}>
              <button
                type="button"
                className={styles.iconBtn}
                onClick={toggleMute}
                aria-label={isMuted ? 'Unmute video' : 'Mute video'}
                title={isMuted ? 'Unmute' : 'Mute'}
              >
                {isMuted || volume === 0 ? (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" stroke="none" />
                    <line x1="23" y1="9" x2="17" y2="15" />
                    <line x1="17" y1="9" x2="23" y2="15" />
                  </svg>
                ) : (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" stroke="none" />
                    <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                    <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                  </svg>
                )}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={isMuted ? 0 : volume}
                onChange={handleVolumeChange}
                aria-label="Volume"
                className={styles.volumeSlider}
              />
            </div>

            <span className={styles.timeReadout}>
              {formatTime(currentTime)}
              <span className={styles.timeTotal}>
                {' '}
                <span className={styles.timeSep}>/</span> {formatTime(duration)}
              </span>
            </span>
          </div>

          <div className={styles.rightGroup}>
            <button
              type="button"
              className={styles.speedBtn}
              onClick={cycleSpeed}
              aria-label={`Playback speed ${SPEED_STEPS[speedIdx]}x, click to change`}
              title="Playback speed"
            >
              {SPEED_STEPS[speedIdx]}x
            </button>

            {onExpand && variant === 'inline' && (
              <button
                type="button"
                className={styles.iconBtn}
                onClick={(e) => onExpand(e.currentTarget)}
                aria-label="Open video in theater viewer"
                title="Theater viewer"
              >
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="2" y="5" width="20" height="14" rx="2" />
                </svg>
              </button>
            )}

            <button
              type="button"
              className={styles.iconBtn}
              onClick={toggleFullscreen}
              aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
              title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
            >
              {isFullscreen ? (
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <polyline points="4 14 10 14 10 20" />
                  <polyline points="20 10 14 10 14 4" />
                  <line x1="14" y1="10" x2="21" y2="3" />
                  <line x1="3" y1="21" x2="10" y2="14" />
                </svg>
              ) : (
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <polyline points="15 3 21 3 21 9" />
                  <polyline points="9 21 3 21 3 15" />
                  <line x1="21" y1="3" x2="14" y2="10" />
                  <line x1="3" y1="21" x2="10" y2="14" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
