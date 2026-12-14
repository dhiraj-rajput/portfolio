import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { ResearchEntry } from '../../types';
import { assetUrl } from '../../utils/assets';
import { useScrollLock } from '../../hooks/useScrollLock';
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon } from '../icons';
import { ResearchVideoPlayer } from './ResearchVideoPlayer';
import styles from './ResearchSection.module.css';

interface ResearchLightboxProps {
  entries: ResearchEntry[];
  activeIndex: number | null;
  onClose: () => void;
  onStep: (dir: 1 | -1) => void;
  openerRef: React.RefObject<HTMLElement | null>;
}

interface ScrollAnchor {
  fx: number;
  fy: number;
  vx: number;
  vy: number;
}

const MIN_ZOOM = 1;
const MAX_ZOOM = 3;
const ZOOM_STEP = 0.5;
const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

/**
 * Full-screen interactive Lightbox for Research & Innovation media (images + video):
 * - Cursor-anchored click-to-zoom (zooms into the exact point clicked, not the top!)
 * - Smooth click-and-drag panning while zoomed
 * - Center-anchored toolbar + / - / reset zoom controls
 * - Custom YouTube-style CSS controls for video playback
 * - Keyboard navigation, Tab focus trapping, touch swipe, responsive across all aspect ratios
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
  const [baseWidth, setBaseWidth] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const lightboxRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const pendingAnchorRef = useRef<ScrollAnchor | null>(null);
  const dragStateRef = useRef<{
    active: boolean;
    moved: boolean;
    startX: number;
    startY: number;
    scrollLeft: number;
    scrollTop: number;
  }>({ active: false, moved: false, startX: 0, startY: 0, scrollLeft: 0, scrollTop: 0 });
  const touchStartX = useRef<number | null>(null);

  useScrollLock(open);

  const isVideo = Boolean(active?.videoUrl);

  const captureBaseSize = useCallback(() => {
    const img = imgRef.current;
    if (!img) return;
    if (zoom === 1) {
      const rect = img.getBoundingClientRect();
      if (rect.width > 0) {
        setBaseWidth(rect.width);
      }
    }
  }, [zoom]);

  const anchorViewportCenter = useCallback(() => {
    const vp = viewportRef.current;
    const img = imgRef.current;
    if (!vp || !img) return;
    const imgW = img.offsetWidth || img.getBoundingClientRect().width;
    const imgH = img.offsetHeight || img.getBoundingClientRect().height;
    if (imgW <= 0 || imgH <= 0) return;

    const fx = zoom === 1 ? 0.5 : (vp.scrollLeft + vp.clientWidth / 2) / imgW;
    const fy = zoom === 1 ? 0.5 : (vp.scrollTop + vp.clientHeight / 2) / imgH;
    pendingAnchorRef.current = {
      fx: Math.min(1, Math.max(0, fx)),
      fy: Math.min(1, Math.max(0, fy)),
      vx: vp.clientWidth / 2,
      vy: vp.clientHeight / 2,
    };
  }, [zoom]);

  const handleStep = useCallback(
    (dir: 1 | -1) => {
      setBaseWidth(null);
      pendingAnchorRef.current = null;
      setZoom(1);
      onStep(dir);
    },
    [onStep],
  );

  const handleClose = useCallback(() => {
    setBaseWidth(null);
    pendingAnchorRef.current = null;
    setZoom(1);
    onClose();
  }, [onClose]);

  const zoomIn = useCallback(() => {
    captureBaseSize();
    anchorViewportCenter();
    setZoom((z) => Math.min(MAX_ZOOM, Number((z + ZOOM_STEP).toFixed(2))));
  }, [anchorViewportCenter, captureBaseSize]);

  const zoomOut = useCallback(() => {
    anchorViewportCenter();
    setZoom((z) => Math.max(MIN_ZOOM, Number((z - ZOOM_STEP).toFixed(2))));
  }, [anchorViewportCenter]);

  const resetZoom = useCallback(() => {
    pendingAnchorRef.current = null;
    setZoom(1);
  }, []);

  // Cursor-anchored click-to-zoom: zooms directly onto the exact clicked coordinate
  const handleImageClick = useCallback(
    (e: React.MouseEvent<HTMLImageElement>) => {
      if (dragStateRef.current.moved) {
        dragStateRef.current.moved = false;
        return;
      }

      const img = imgRef.current;
      const vp = viewportRef.current;
      if (!img || !vp) return;

      if (zoom > 1) {
        pendingAnchorRef.current = null;
        setZoom(1);
        return;
      }

      const imgRect = img.getBoundingClientRect();
      const vpRect = vp.getBoundingClientRect();
      if (imgRect.width <= 0 || imgRect.height <= 0) return;

      setBaseWidth(imgRect.width);

      const fx = Math.min(1, Math.max(0, (e.clientX - imgRect.left) / imgRect.width));
      const fy = Math.min(1, Math.max(0, (e.clientY - imgRect.top) / imgRect.height));
      const vx = Math.min(vpRect.width, Math.max(0, e.clientX - vpRect.left));
      const vy = Math.min(vpRect.height, Math.max(0, e.clientY - vpRect.top));

      pendingAnchorRef.current = { fx, fy, vx, vy };
      setZoom(2);
    },
    [zoom],
  );

  // Apply scroll position immediately after DOM updates to the new zoomed dimensions
  useIsomorphicLayoutEffect(() => {
    const vp = viewportRef.current;
    const img = imgRef.current;
    const anchor = pendingAnchorRef.current;
    if (!vp || !img) return;

    if (zoom <= 1) {
      vp.scrollLeft = 0;
      vp.scrollTop = 0;
      pendingAnchorRef.current = null;
      return;
    }

    if (!anchor) return;

    const applyScroll = () => {
      const targetW = img.offsetWidth;
      const targetH = img.offsetHeight;
      if (targetW <= 0 || targetH <= 0) return;

      // Center the clicked point smoothly in the viewport (or pin right under cursor if room permits)
      const desiredLeft = anchor.fx * targetW - anchor.vx;
      const desiredTop = anchor.fy * targetH - anchor.vy;
      vp.scrollLeft = Math.max(0, Math.min(vp.scrollWidth - vp.clientWidth, desiredLeft));
      vp.scrollTop = Math.max(0, Math.min(vp.scrollHeight - vp.clientHeight, desiredTop));
      pendingAnchorRef.current = null;
    };

    applyScroll();
    const raf = requestAnimationFrame(applyScroll);
    return () => cancelAnimationFrame(raf);
  }, [zoom, activeIndex]);

  // Smooth click-and-drag panning while zoomed
  const handleViewportPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (zoom <= 1 || e.pointerType === 'touch') return;
    const vp = viewportRef.current;
    if (!vp) return;
    dragStateRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      scrollLeft: vp.scrollLeft,
      scrollTop: vp.scrollTop,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleViewportPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragStateRef.current;
    if (!d.active) return;
    const vp = viewportRef.current;
    if (!vp) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (!d.moved && (Math.abs(dx) > 5 || Math.abs(dy) > 5)) {
      d.moved = true;
      setIsDragging(true);
    }
    if (d.moved) {
      vp.scrollLeft = d.scrollLeft - dx;
      vp.scrollTop = d.scrollTop - dy;
    }
  };

  const handleViewportPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.active) return;
    dragStateRef.current.active = false;
    setIsDragging(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const keyHandlersRef = useRef({
    isVideo,
    handleClose,
    handleStep,
    zoomIn,
    zoomOut,
    resetZoom,
  });

  useEffect(() => {
    keyHandlersRef.current = {
      isVideo,
      handleClose,
      handleStep,
      zoomIn,
      zoomOut,
      resetZoom,
    };
  }, [isVideo, handleClose, handleStep, zoomIn, zoomOut, resetZoom]);

  // Focus Close on open and restore opener focus on close (does not re-run on zoom changes)
  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const opener = openerRef.current;
    return () => {
      opener?.focus({ preventScroll: true });
    };
  }, [open, openerRef]);

  useEffect(() => {
    if (!open) return;

    const onKey = (e: KeyboardEvent) => {
      const {
        isVideo: currentIsVideo,
        handleClose: close,
        handleStep: step,
        zoomIn: doZoomIn,
        zoomOut: doZoomOut,
        resetZoom: doResetZoom,
      } = keyHandlersRef.current;

      const target = e.target as HTMLElement | null;
      const isVideoOrSliderTarget = Boolean(
        target &&
          (target.tagName === 'INPUT' ||
            target.getAttribute('role') === 'slider' ||
            target.closest('[role="slider"], [data-video-player]')),
      );

      if (e.key === 'Escape') {
        close();
      } else if (e.key === 'ArrowRight') {
        if (isVideoOrSliderTarget) return;
        step(1);
      } else if (e.key === 'ArrowLeft') {
        if (isVideoOrSliderTarget) return;
        step(-1);
      } else if (!currentIsVideo && (e.key === '+' || e.key === '=')) {
        e.preventDefault();
        doZoomIn();
      } else if (!currentIsVideo && (e.key === '-' || e.key === '_')) {
        e.preventDefault();
        doZoomOut();
      } else if (!currentIsVideo && e.key === '0') {
        e.preventDefault();
        doResetZoom();
      } else if (e.key === 'Tab') {
        const container = lightboxRef.current;
        if (!container) return;
        const focusables = Array.from(
          container.querySelectorAll<HTMLElement>(
            'button:not([disabled]), a[href], input:not([disabled]), [role="slider"], [tabindex]:not([tabindex="-1"])',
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
    return () => {
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  if (!active || typeof document === 'undefined') return null;

  const videoSrc = active.videoUrl ? assetUrl(active.videoUrl) : '';
  const zoomedWidth =
    zoom > 1
      ? Math.round((baseWidth ?? Math.min(active.imageWidth ?? 800, 960)) * zoom)
      : undefined;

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
              onClick={resetZoom}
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
          <ResearchVideoPlayer
            key={active.id}
            src={videoSrc}
            poster={active.videoPoster ? assetUrl(active.videoPoster) : undefined}
            ariaLabel={active.videoCaption || active.title}
            autoPlay
            defaultMuted={false}
            variant="lightbox"
          />
        ) : active.image ? (
          <div
            ref={viewportRef}
            className={`${styles.lbImgViewport} ${zoom > 1 ? styles.lbImgViewportZoomed : ''} ${isDragging ? styles.lbImgDragging : ''}`}
            onContextMenu={(e) => e.preventDefault()}
            onPointerDown={handleViewportPointerDown}
            onPointerMove={handleViewportPointerMove}
            onPointerUp={handleViewportPointerUp}
            onPointerCancel={handleViewportPointerUp}
          >
            <img
              ref={imgRef}
              key={active.id}
              src={assetUrl(active.image)}
              alt={`${active.title} Preview`}
              width={active.imageWidth}
              height={active.imageHeight}
              onClick={handleImageClick}
              draggable={false}
              className={`${styles.lbImg} ${zoom > 1 ? styles.lbImgZoomed : ''}`}
              style={
                zoomedWidth
                  ? {
                      width: `${zoomedWidth}px`,
                      height: 'auto',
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
