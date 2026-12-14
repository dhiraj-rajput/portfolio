import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Link } from 'react-router-dom';
import { researchEntries } from '../../data/research';
import { assetUrl } from '../../utils/assets';
import { usePerfTier } from '../../hooks/usePerformanceTier';
import { useMotionReduced } from '../../hooks/useMotionReduced';
import { ParticleLayer, type MinecraftParticle, type ParticleHandle } from './ParticleLayer';
import { AutoPlayResearchVideo } from './AutoPlayResearchVideo';
import { ResearchLightbox } from './ResearchLightbox';
import { PackedTagList } from '../PackedTagList/PackedTagList';
import styles from './ResearchSection.module.css';

const LAVA_COLORS = ['#ffd700', '#ff6600', '#ff2200', '#ff8c00', '#ffffff', '#4a1103'];
const WATER_COLORS = ['#1d4ed8', '#2563eb', '#3b82f6', '#60a5fa', '#93c5fd', '#475569'];

function subscribeTheme(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });
  return () => observer.disconnect();
}

const getIsLightSnapshot = (): boolean =>
  document.documentElement.getAttribute('data-theme') === 'light';
const getIsLightServerSnapshot = (): boolean => false;

/**
 * Research & Innovation Section
 *
 * Professional 120fps GPU Fluid Timeline:
 * - 100% GPU-accelerated: Uses composite-only transforms (scaleY & translate3d) with ZERO layout reflow.
 * - Synchronous scroll sampling in requestAnimationFrame for fluid, frictionless motion.
 * - Dot Absorption / Merge: The droplet permanently swells and expands in size as it absorbs each milestone dot!
 * - Track extends all the way to the very bottom of the last card.
 * - One-way ratchet: Flows downward as you scroll, NEVER retracts or comes back up.
 * - Authentic Minecraft voxel particles popping out of the droplet continuously while on screen.
 */
export function ResearchSection() {
  const perfTier = usePerfTier();
  const reduced = useMotionReduced();
  const spawnMs = perfTier === 'low' ? 560 : 280;
  const sectionRef = useRef<HTMLElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const streamRef = useRef<HTMLDivElement>(null);
  const dropletRef = useRef<HTMLDivElement>(null);
  const dotElsRef = useRef<HTMLElement[]>([]);

  const currentProgressRef = useRef<number>(0);
  const maxTargetRef = useRef<number>(0);
  const spanRef = useRef<number>(100);
  const startOffsetRef = useRef<number>(28);
  const dotPositionsRef = useRef<number[]>([]);
  const absorbedCountRef = useRef<number>(0);

  // Direction & out-of-bounds tracking
  const wasInViewRef = useRef<boolean>(false);
  const lastScrollYRef = useRef<number>(typeof window !== 'undefined' ? window.scrollY : 0);
  const scrollDirRef = useRef<'down' | 'up'>('down');
  const entryModeRef = useRef<'flow-with-scroll' | 'fall-to-last'>('flow-with-scroll');

  const particlesRef = useRef<ParticleHandle>(null);
  const lightboxOpenerRef = useRef<HTMLElement | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const openLightbox = useCallback((idx: number, opener: HTMLElement) => {
    lightboxOpenerRef.current = opener;
    setLightboxIndex(idx);
  }, []);

  const closeLightbox = useCallback(() => {
    setLightboxIndex(null);
  }, []);

  const stepLightbox = useCallback((dir: 1 | -1) => {
    setLightboxIndex((prev) =>
      prev === null ? prev : (prev + dir + researchEntries.length) % researchEntries.length,
    );
  }, []);

  const isLightMode = useSyncExternalStore(
    subscribeTheme,
    getIsLightSnapshot,
    getIsLightServerSnapshot,
  );
  const isLightModeRef = useRef<boolean>(isLightMode);

  useEffect(() => {
    isLightModeRef.current = isLightMode;
  }, [isLightMode]);

  // Minecraft burst when merging with a dot
  const triggerMergeBurst = (dotIdx: number) => {
    const palette = isLightModeRef.current ? WATER_COLORS : LAVA_COLORS;
    let nextId = Date.now() + dotIdx * 100;
    const burst: MinecraftParticle[] = [];
    for (let i = 0; i < 9; i++) {
      const angle = (i / 9) * Math.PI * 2;
      const speed = Math.random() * 26 + 12;
      burst.push({
        id: ++nextId,
        dx: Math.cos(angle) * speed,
        dy: Math.sin(angle) * speed - 10,
        size: Math.random() < 0.5 ? 4 : 5,
        color: palette[Math.floor(Math.random() * palette.length)],
      });
    }
    particlesRef.current?.add(burst, 14);
  };

  // 120fps GPU-Accelerated Viscous Fluid Engine (runs ONLY while section is near viewport and motion is ON)
  useEffect(() => {
    let animId: number | null = null;
    let nearView = false;

    const measureLayout = () => {
      const el = timelineRef.current;
      if (!el) return;

      const timelineRect = el.getBoundingClientRect();
      const spines = el.querySelectorAll<HTMLElement>(`.${styles.spine}`);
      if (spines.length === 0) return;

      dotElsRef.current = Array.from(el.querySelectorAll<HTMLElement>(`.${styles.spineDot}`));

      const firstSpine = spines[0];
      const articles = el.querySelectorAll<HTMLElement>(`.${styles.entry}`);
      const lastEntry = articles[articles.length - 1];
      const lastCard = lastEntry?.querySelector<HTMLElement>(`.${styles.card}`);

      const firstSpineRect = firstSpine.getBoundingClientRect();
      const firstDot = dotElsRef.current[0];
      const dotHalf = firstDot ? firstDot.offsetHeight / 2 : 7;
      const startY = firstSpineRect.top + 22 + dotHalf - timelineRect.top;
      startOffsetRef.current = startY;

      const lastCardTarget = lastCard || lastEntry;
      const lastCardRect = lastCardTarget.getBoundingClientRect();
      const endY = lastCardRect.bottom - timelineRect.top;

      const span = Math.max(endY - startY, 150);
      spanRef.current = span;

      const dotYs: number[] = [];
      spines.forEach((spine) => {
        const spineRect = spine.getBoundingClientRect();
        const dotCenter = spineRect.top + 22 + dotHalf - timelineRect.top;
        dotYs.push(dotCenter - startY);
      });
      dotPositionsRef.current = dotYs;

      if (trackRef.current) {
        trackRef.current.style.top = `${startY}px`;
        trackRef.current.style.height = `${span}px`;
      }
    };

    measureLayout();

    const resizeObserver = new ResizeObserver(() => {
      measureLayout();
    });
    if (timelineRef.current) {
      resizeObserver.observe(timelineRef.current);
    }

    const timer1 = setTimeout(measureLayout, 300);
    const timer2 = setTimeout(measureLayout, 900);

    const stopLoop = () => {
      if (animId !== null) {
        cancelAnimationFrame(animId);
        animId = null;
      }
    };

    const resetAnimation = () => {
      maxTargetRef.current = 0;
      currentProgressRef.current = 0;
      absorbedCountRef.current = 0;
      if (streamRef.current) {
        streamRef.current.style.transform = 'scaleY(0)';
      }
      if (dropletRef.current) {
        dropletRef.current.style.transform = 'translate3d(-50%, 0, 0) scale(1)';
      }
      dotElsRef.current.forEach((dot) => {
        dot.classList.remove(styles.spineDotIgnited);
      });
      particlesRef.current?.clear();
    };

    const resetDots = () => {
      dotElsRef.current.forEach((dot) => {
        dot.classList.remove(styles.spineDotIgnited);
      });
    };

    if (reduced) {
      resetAnimation();
      window.addEventListener('resize', measureLayout);
      return () => {
        window.removeEventListener('resize', measureLayout);
        resizeObserver.disconnect();
        clearTimeout(timer1);
        clearTimeout(timer2);
      };
    }

    const fluidLoop = () => {
      animId = null;
      if (!nearView && !wasInViewRef.current) {
        return;
      }
      const sectionEl = sectionRef.current;
      const el = timelineRef.current;
      const stream = streamRef.current;
      const droplet = dropletRef.current;

      let needsNextFrame = false;

      if (sectionEl && el && stream && droplet && spanRef.current > 0) {
        const currentScrollY = window.scrollY;
        const scrollDelta = currentScrollY - lastScrollYRef.current;
        if (scrollDelta > 2) {
          scrollDirRef.current = 'down';
        } else if (scrollDelta < -2) {
          scrollDirRef.current = 'up';
        }
        lastScrollYRef.current = currentScrollY;

        const sRect = sectionEl.getBoundingClientRect();
        const windowH = window.innerHeight;
        const isInView = sRect.bottom > 40 && sRect.top < windowH - 40;

        if (!isInView) {
          if (wasInViewRef.current) {
            wasInViewRef.current = false;
            resetAnimation();
          }
          return;
        }

        if (!wasInViewRef.current) {
          wasInViewRef.current = true;
          currentProgressRef.current = 0;
          absorbedCountRef.current = 0;
          resetDots();

          if (scrollDirRef.current === 'up' || sRect.top < 0) {
            entryModeRef.current = 'fall-to-last';
            maxTargetRef.current = 1.0;
          } else {
            entryModeRef.current = 'flow-with-scroll';
            maxTargetRef.current = 0;
          }
        }

        const span = spanRef.current;
        const startY = startOffsetRef.current;
        const firstDotScreenY = el.getBoundingClientRect().top + startY;
        const viewportReadingY = windowH * 0.68;

        if (entryModeRef.current === 'fall-to-last') {
          const remaining = 1.0 - currentProgressRef.current;
          if (remaining >= 0.0005) {
            const step = Math.max(remaining * 0.038, 0.0035);
            currentProgressRef.current = Math.min(currentProgressRef.current + step, 1.0);
            needsNextFrame = 1.0 - currentProgressRef.current >= 0.0005;
          } else {
            currentProgressRef.current = 1.0;
          }
        } else {
          const scrolled = viewportReadingY - firstDotScreenY;
          const rawProgress = Math.min(Math.max(scrolled / span, 0), 1);
          if (rawProgress > maxTargetRef.current) {
            maxTargetRef.current = rawProgress;
          }

          const target = maxTargetRef.current;
          const current = currentProgressRef.current;
          const diff = target - current;
          if (Math.abs(diff) >= 0.0005) {
            currentProgressRef.current = current + diff * 0.18;
            needsNextFrame = Math.abs(target - currentProgressRef.current) >= 0.0005;
          } else {
            currentProgressRef.current = target;
          }
        }

        const progress = currentProgressRef.current;
        const currentDropY = progress * span;

        stream.style.transform = `scaleY(${progress})`;

        const dotYs = dotPositionsRef.current;
        let absorbed = 0;
        let recentMergeBoost = 0;

        dotYs.forEach((dotY, idx) => {
          const distFromDot = Math.abs(currentDropY - dotY);
          if (currentDropY >= dotY - 6) {
            absorbed = idx + 1;
          }
          if (distFromDot < 35) {
            recentMergeBoost = Math.max(
              recentMergeBoost,
              Math.sin((1 - distFromDot / 35) * Math.PI) * 0.55
            );
          }
        });

        if (absorbed > absorbedCountRef.current) {
          triggerMergeBurst(absorbed - 1);
        }
        absorbedCountRef.current = absorbed;

        const isCompact = window.innerWidth <= 640;
        const baseScale = isCompact
          ? 1.0 + (absorbed === 1 ? 0.06 : absorbed === 2 ? 0.12 : absorbed >= 3 ? 0.18 : 0)
          : 1.0 + (absorbed === 1 ? 0.35 : absorbed === 2 ? 0.75 : absorbed >= 3 ? 1.2 : 0);
        const totalDropletScale = baseScale + (isCompact ? recentMergeBoost * 0.2 : recentMergeBoost);

        droplet.style.transform = `translate3d(-50%, ${currentDropY}px, 0) scale(${totalDropletScale})`;

        dotElsRef.current.forEach((dot, idx) => {
          const dotY = dotYs[idx] ?? 0;
          if (currentDropY >= dotY - 6) {
            dot.classList.add(styles.spineDotIgnited);
          }
        });
      }

      if (needsNextFrame && (nearView || wasInViewRef.current)) {
        animId = requestAnimationFrame(fluidLoop);
      }
    };

    const scheduleLoop = () => {
      if (animId === null && (nearView || wasInViewRef.current)) {
        animId = requestAnimationFrame(fluidLoop);
      }
    };

    const onScroll = () => {
      scheduleLoop();
    };

    const onResize = () => {
      measureLayout();
      scheduleLoop();
    };

    const onVisibilityChange = () => {
      if (!document.hidden) {
        scheduleLoop();
      } else {
        stopLoop();
      }
    };

    const nearObserver = new IntersectionObserver(
      ([entry]) => {
        nearView = entry.isIntersecting;
        if (nearView || wasInViewRef.current) {
          scheduleLoop();
        } else {
          stopLoop();
        }
      },
      { rootMargin: '200px 0px 200px 0px' },
    );
    if (sectionRef.current) nearObserver.observe(sectionRef.current);

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    window.addEventListener('load', onResize);
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('load', onResize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      resizeObserver.disconnect();
      nearObserver.disconnect();
      clearTimeout(timer1);
      clearTimeout(timer2);
      stopLoop();
    };
  }, [reduced]);

  // Minecraft Particle Spawner (pauses immediately when off-screen or Animations: off)
  useEffect(() => {
    if (reduced) {
      particlesRef.current?.clear();
      return;
    }
    let nextId = 0;
    const interval = setInterval(() => {
      if (!wasInViewRef.current) return;

      const palette = isLightModeRef.current ? WATER_COLORS : LAVA_COLORS;
      const count = 1 + (Math.random() < 0.25 + absorbedCountRef.current * 0.15 ? 1 : 0);

      const newParticles: MinecraftParticle[] = [];
      for (let i = 0; i < count; i++) {
        newParticles.push({
          id: ++nextId,
          dx: (Math.random() - 0.5) * (26 + absorbedCountRef.current * 6),
          dy: -(Math.random() * 22 + 8),
          size: Math.random() < 0.6 ? 4 : 5,
          color: palette[Math.floor(Math.random() * palette.length)],
        });
      }

      particlesRef.current?.add(newParticles, 10);
    }, spawnMs);

    return () => clearInterval(interval);
  }, [spawnMs, reduced]);

  return (
    <section id="research" ref={sectionRef} className={styles.section} aria-label="Research and Innovation">
      <header className={styles.header}>
        <h2 className={styles.title}>Research &amp; Innovation</h2>
        <p className={styles.subtitle}>
          Peer-reviewed publications and applied research in edge AI, computer vision, and systems security.
        </p>
      </header>

      <div ref={timelineRef} className={styles.timeline}>
        {/* Continuous Fluid Spine Track with Flowing Stream, Drop, and Minecraft Particles */}
        <div ref={trackRef} className={styles.spineTrack} aria-hidden="true">
          {/* Base Muted Track Line extending all the way to bottom of last card */}
          <div className={styles.baseTrack} />

          {/* Liquid Stream filling downwards via GPU scaleY (zero layout reflow) */}
          <div ref={streamRef} className={styles.liquidStream} />

          {/* The Droplet moving via GPU translate3d and swelling upon merging with dots */}
          <div ref={dropletRef} className={styles.dropletWrapper}>
            <svg className={styles.dropletSvg} viewBox="0 0 20 28" fill="none">
              <defs>
                <filter id="lavaGlow" x="-30%" y="-30%" width="160%" height="160%">
                  <feGaussianBlur in="SourceGraphic" stdDeviation="2.5" result="blur" />
                  <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>
                <linearGradient
                  id="lavaDropGrad"
                  x1="10"
                  y1="0"
                  x2="10"
                  y2="28"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset="0%" stopColor="#ff4500" />
                  <stop offset="45%" stopColor="#ff8c00" />
                  <stop offset="85%" stopColor="#ffd700" />
                  <stop offset="100%" stopColor="#fff7c2" />
                </linearGradient>
                <linearGradient
                  id="waterDropGrad"
                  x1="10"
                  y1="0"
                  x2="10"
                  y2="28"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset="0%" stopColor="#1d4ed8" />
                  <stop offset="55%" stopColor="#3b82f6" />
                  <stop offset="100%" stopColor="#bfdbfe" />
                </linearGradient>
              </defs>

              {/* Organic Teardrop contour */}
              <path
                d="M10 2 C10 2 17 12 17 19 C17 23.5 13.8 27 10 27 C6.2 27 3 23.5 3 19 C3 12 10 2 10 2 Z"
                fill={isLightMode ? 'url(#waterDropGrad)' : 'url(#lavaDropGrad)'}
                filter={isLightMode ? undefined : 'url(#lavaGlow)'}
              />

              {/* Inner Specular Core Glint */}
              <ellipse
                cx="8"
                cy="18"
                rx="1.8"
                ry="2.6"
                fill="#ffffff"
                opacity={isLightMode ? 0.85 : 0.75}
              />
            </svg>

            {/* Minecraft Voxel Particle Pop Spawner */}
            <div className={styles.particleEmitter}>
              <ParticleLayer handleRef={particlesRef} />
            </div>
          </div>
        </div>

        {/* Timeline Entries */}
        {researchEntries.map((entry, idx) => (
          <article key={entry.id} className={styles.entry}>
            {/* Timeline Spine Dot Node */}
            <div className={styles.spine}>
              <div className={styles.spineDot} aria-hidden="true" />
            </div>

            {/* Entry Card */}
            <div className={styles.card}>
              <div className={styles.cardMeta}>
                <span className={styles.categoryBadge}>{entry.category}</span>
                <span className={styles.yearBadge}>{entry.year}</span>
              </div>

              <h3 className={styles.entryTitle}>{entry.title}</h3>
              <p className={styles.venue}>{entry.venue}</p>
              <p className={styles.description}>{entry.description}</p>

              {/* Media Preview: Video or Screenshot (clickable to expand/zoom in Lightbox) */}
              {entry.videoUrl ? (
                <AutoPlayResearchVideo
                  src={assetUrl(entry.videoUrl)}
                  poster={entry.videoPoster ? assetUrl(entry.videoPoster) : undefined}
                  caption={entry.videoCaption}
                  paused={lightboxIndex !== null}
                  onExpand={(opener) => openLightbox(idx, opener)}
                />
              ) : entry.image ? (
                <div className={styles.mediaWrap}>
                  <button
                    type="button"
                    className={styles.mediaZoomTrigger}
                    onClick={(e) => openLightbox(idx, e.currentTarget)}
                    aria-label={`View and zoom ${entry.title} preview`}
                  >
                    <img
                      src={assetUrl(entry.image)}
                      alt={`${entry.title} Preview`}
                      width={entry.imageWidth}
                      height={entry.imageHeight}
                      className={styles.mediaImg}
                      loading="lazy"
                      decoding="async"
                    />
                    <span className={styles.mediaZoomHint} aria-hidden="true">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="11" cy="11" r="8" />
                        <line x1="21" y1="21" x2="16.65" y2="16.65" />
                        <line x1="11" y1="8" x2="11" y2="14" />
                        <line x1="8" y1="11" x2="14" y2="11" />
                      </svg>
                      <span>Click to zoom</span>
                    </span>
                  </button>
                </div>
              ) : null}

              <div className={styles.footer}>
                <PackedTagList
                  tags={entry.tags}
                  className={styles.tags}
                  tagClassName={styles.tag}
                />

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'flex-end',
                    flexWrap: 'wrap',
                    gap: '16px',
                    width: '100%',
                  }}
                >
                  <Link
                    to={`/research/${entry.id}`}
                    className={styles.readLink}
                    aria-label={`View details for ${entry.title}`}
                  >
                    Details →
                  </Link>
                  {entry.link && entry.link !== '#' && (
                    <a
                      href={entry.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.readLink}
                      aria-label={`${entry.actionLabel || 'View Project ↗'}: ${entry.title}`}
                    >
                      {entry.actionLabel || 'View Project ↗'}
                    </a>
                  )}
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>

      <ResearchLightbox
        entries={researchEntries}
        activeIndex={lightboxIndex}
        onClose={closeLightbox}
        onStep={stepLightbox}
        openerRef={lightboxOpenerRef}
      />
    </section>
  );
}
