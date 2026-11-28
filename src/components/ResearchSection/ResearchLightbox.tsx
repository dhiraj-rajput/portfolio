import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { ResearchEntry } from '../../types';
import { assetUrl } from '../../utils/assets';
import { useScrollLock } from '../../hooks/useScrollLock';
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon } from '../icons';
import styles from './ResearchSection.module.css';

interface ResearchLightboxProps {
  entries: ResearchEntry[];
  activeIndex: number | null;
  onClose: () => void;
  onStep: (dir: 1 | -1) => void;
  openerRef: React.RefObject<HTMLElement | null>;
}

const MIN_ZOOM = 1;
const MAX_ZOOM = 2.5;
const ZOOM_STEP = 0.5;

/**
 * Full-screen interactive Lightbox for Research & Innovation media (images + video),
 * matching the Sketchbook viewer experience with zoom controls, keyboard navigation,
 * Tab focus trapping, touch swipe, and responsive support across all aspect ratios.
 */
export function ResearchLightbox({
  entries,
  activeIndex,
  onClose,
  onStep,
  openerRef,
}: ResearchLightboxProps) {
  const open = activeIndex !== null;
  const active = activeIndex !== null ? entries[activeIndex] : null;
  const [zoom, setZoom] = useState(1);

  const lightboxRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const touchStartX = useRef<number | null>(null);

  useScrollLock(open);

  const isVideo = Boolean(active?.videoUrl);

  const handleStep = useCallback(
    (dir: 1 | -1) => {
      setZoom(1);
      onStep(dir);
    },
    [onStep],
  );

  const handleClose = useCallback(() => {
    setZoom(1);
    onClose();
  }, [onClose]);

  const zoomIn = useCallback(() => {
    setZoom((z) => Math.min(MAX_ZOOM, Number((z + ZOOM_STEP).toFixed(2))));
  }, []);

  const zoomOut = useCallback(() => {
    setZoom((z) => Math.max(MIN_ZOOM, Number((z - ZOOM_STEP).toFixed(2))));
  }, []);

  const toggleZoom = useCallback(() => {
    setZoom((z) => (z > 1 ? 1 : 2));
  }, []);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleClose();
      } else if (e.key === 'ArrowRight') {
        handleStep(1);
      } else if (e.key === 'ArrowLeft') {
        handleStep(-1);
      } else if (!isVideo && (e.key === '+' || e.key === '=')) {
        e.preventDefault();
        zoomIn();
      } else if (!isVideo && (e.key === '-' || e.key === '_')) {
        e.preventDefault();
        zoomOut();
      } else if (!isVideo && e.key === '0') {
        e.preventDefault();
        setZoom(1);
      } else if (e.key === 'Tab') {
        const container = lightboxRef.current;
        if (!container) return;
        const focusables = Array.from(
          container.querySelectorAll<HTMLElement>(
            'button:not([disabled]), a[href], video[controls], [tabindex]:not([tabindex="-1"])',
          ),
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKey);
    const opener = openerRef.current;
    return () => {
      window.removeEventListener('keydown', onKey);
      opener?.focus({ preventScroll: true });
    };
  }, [open, isVideo, handleClose, handleStep, zoomIn, zoomOut, openerRef]);

  if (!active || typeof document === 'undefined') return null;

  const videoSrc = active.videoUrl ? assetUrl(active.videoUrl) : '';

  return createPortal(
    <div
      ref={lightboxRef}
      className={styles.lightbox}
      role="dialog"
      aria-modal="true"
      aria-label={`${active.title} (${(activeIndex ?? 0) + 1} of ${entries.length})`}
      onClick={handleClose}
      onTouchStart={(e) => {
        if (zoom > 1) return;
        touchStartX.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (zoom > 1 || touchStartX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchStartX.current;
        touchStartX.current = null;
        if (Math.abs(dx) > 55) handleStep(dx < 0 ? 1 : -1);
      }}
    >
      {/* Top Toolbar: Zoom Controls (for images) + Close */}
      <div className={styles.lbTopBar} onClick={(e) => e.stopPropagation()}>
        {!isVideo && (
          <div className={styles.lbZoomGroup} role="group" aria-label="Zoom controls">
            <button
              type="button"
              className={styles.lbZoomBtn}
              onClick={zoomOut}
              disabled={zoom <= MIN_ZOOM}
              aria-label="Zoom out"
              title="Zoom out (-)"
            >
              −
            </button>
            <button
              type="button"
              className={styles.lbZoomReadout}
              onClick={() => setZoom(1)}
              aria-label={`Current zoom ${Math.round(zoom * 100)}%, click to reset`}
              title="Reset zoom (0)"
            >
              {Math.round(zoom * 100)}%
            </button>
            <button
              type="button"
              className={styles.lbZoomBtn}
              onClick={zoomIn}
              disabled={zoom >= MAX_ZOOM}
              aria-label="Zoom in"
              title="Zoom in (+)"
            >
              +
            </button>
          </div>
        )}

        <button
          ref={closeRef}
          type="button"
          className={styles.lbCloseBtn}
          onClick={handleClose}
          aria-label="Close media viewer"
        >
          <CloseIcon width={20} height={20} aria-hidden="true" />
        </button>
      </div>

      {/* Main Media Stage */}
      <div className={styles.lbStage} onClick={(e) => e.stopPropagation()}>
        {isVideo ? (
          <div className={styles.lbVideoWrap} onContextMenu={(e) => e.preventDefault()}>
            <video
              key={active.id}
              src={videoSrc}
              poster={active.videoPoster ? assetUrl(active.videoPoster) : undefined}
              playsInline
              autoPlay
              loop
              controls
              controlsList="nodownload"
              onContextMenu={(e) => e.preventDefault()}
              aria-label={active.videoCaption || active.title}
              className={styles.lbVideo}
            />
          </div>
        ) : active.image ? (
          <div
            className={`${styles.lbImgViewport} ${zoom > 1 ? styles.lbImgViewportZoomed : ''}`}
            onContextMenu={(e) => e.preventDefault()}
          >
            <img
              key={active.id}
              src={assetUrl(active.image)}
              alt={`${active.title} Preview`}
              width={active.imageWidth}
              height={active.imageHeight}
              onClick={toggleZoom}
              draggable={false}
              className={`${styles.lbImg} ${zoom > 1 ? styles.lbImgZoomed : ''}`}
              style={
                zoom > 1
                  ? {
                      width: `${Math.round((active.imageWidth ?? 800) * zoom)}px`,
                      maxWidth: 'none',
                      maxHeight: 'none',
                    }
                  : undefined
              }
            />
          </div>
        ) : null}

        <div className={styles.lbCaption}>
          <strong>{active.title}</strong>
          <span>{active.videoCaption || active.venue}</span>
          <span className={styles.lbCounter}>
            {(activeIndex ?? 0) + 1} / {entries.length}
          </span>
        </div>
      </div>

      {/* Prev / Next Navigation Arrows */}
      {entries.length > 1 && (
        <>
          <button
            type="button"
            className={`${styles.lbNavCtrl} ${styles.lbPrev}`}
            onClick={(e) => {
              e.stopPropagation();
              handleStep(-1);
            }}
            aria-label="Previous research item"
          >
            <ChevronLeftIcon width={22} height={22} aria-hidden="true" />
          </button>
          <button
            type="button"
            className={`${styles.lbNavCtrl} ${styles.lbNext}`}
            onClick={(e) => {
              e.stopPropagation();
              handleStep(1);
            }}
            aria-label="Next research item"
          >
            <ChevronRightIcon width={22} height={22} aria-hidden="true" />
          </button>
        </>
      )}
    </div>,
    document.body,
  );
}
