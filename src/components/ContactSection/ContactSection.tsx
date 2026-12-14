import { useState, useEffect, useRef, useCallback } from 'react';
import { contactInfo, contactDetailsList } from '../../data/contact';
import { useMotionReduced } from '../../hooks/useMotionReduced';
import styles from './ContactSection.module.css';

const LINK_TARGET_INDICES: number[] = (() => {
  let rank = 1; // 0 is reserved for the primary CTA button
  return contactDetailsList.map((d) => (d.href ? rank++ : -1));
})();
const TOTAL_TOUR_TARGETS = 1 + contactDetailsList.filter((d) => Boolean(d.href)).length;

/**
 * Contact Section
 *
 * Short, simple, direct contact links with an enchanting interactive
 * hand cursor that guides and clicks through each contact channel continuously!
 */
export function ContactSection() {
  const reduced = useMotionReduced();
  const sectionRef = useRef<HTMLElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const ctaBtnRef = useRef<HTMLAnchorElement>(null);
  const detailLinkRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [activeTargetIdx, setActiveTargetIdx] = useState<number>(0);
  const [isClicking, setIsClicking] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [handPos, setHandPos] = useState<{ x: number; y: number; visible: boolean }>({
    x: 24,
    y: 160,
    visible: true,
  });
  const [isUserHovering, setIsUserHovering] = useState<boolean>(false);
  const [isInView, setIsInView] = useState<boolean>(false);

  const handleCopyEmail = useCallback(() => {
    const email = contactInfo.email.address;
    const markCopied = () => {
      setCopied(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopied(false), 2200);
    };

    const fallbackCopy = () => {
      if (typeof document === 'undefined') return;
      const textarea = document.createElement('textarea');
      textarea.value = email;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      textarea.style.pointerEvents = 'none';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        if (document.execCommand('copy')) {
          markCopied();
        }
      } catch {
        // Ignore if copy is blocked
      } finally {
        document.body.removeChild(textarea);
      }
    };

    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(email).then(markCopied, fallbackCopy);
    } else {
      fallbackCopy();
    }
  }, []);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  // Run the guided hand tour only while the section is on screen (all devices).
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setIsInView(entry.isIntersecting), { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Update hand position to current target
  const updateHandToCurrentTarget = useCallback(() => {
    const inner = innerRef.current;
    if (!inner) return;

    const targets = [ctaBtnRef.current, ...detailLinkRefs.current.filter(Boolean)].filter(
      Boolean
    ) as HTMLElement[];

    if (targets.length === 0) return;

    const safeIdx = activeTargetIdx % targets.length;
    const currentEl = targets[safeIdx];
    if (!currentEl) return;

    const innerRect = inner.getBoundingClientRect();
    const elRect = currentEl.getBoundingClientRect();

    // Aim fingertip to the trailing right edge of the target so it never obscures text
    const isCta = currentEl === ctaBtnRef.current;
    const rawX = isCta
      ? elRect.left - innerRect.left + elRect.width - 14
      : elRect.right - innerRect.left + 2;
    const targetX = Math.max(8, Math.min(rawX, innerRect.width - 36));
    const targetY = elRect.top - innerRect.top + elRect.height * 0.65;

    setHandPos({
      x: targetX,
      y: targetY,
      visible: true,
    });
  }, [activeTargetIdx]);

  // Automated Tour Orchestration: pauses immediately when hovered, off-screen, or Animations: off
  useEffect(() => {
    if (reduced || isUserHovering || !isInView) {
      const hideTimer = setTimeout(() => {
        setIsClicking(false);
        setHandPos((prev) => ({ ...prev, visible: false }));
      }, 0);
      return () => clearTimeout(hideTimer);
    }

    // Step 1: Position hand to active target immediately
    const moveTimer = setTimeout(() => {
      updateHandToCurrentTarget();
    }, 0);

    // Step 2: Perform the click down
    const clickTimer = setTimeout(() => {
      setIsClicking(true);
    }, 260);

    // Step 3: Release click after snappy tactile depression
    const releaseTimer = setTimeout(() => {
      setIsClicking(false);
    }, 450);

    // Step 4: Advance to next target (wrapping around continuously)
    const nextTimer = setTimeout(() => {
      if (TOTAL_TOUR_TARGETS > 0) {
        setActiveTargetIdx((prev) => (prev + 1) % TOTAL_TOUR_TARGETS);
      }
    }, 720);

    return () => {
      clearTimeout(moveTimer);
      clearTimeout(clickTimer);
      clearTimeout(releaseTimer);
      clearTimeout(nextTimer);
    };
  }, [activeTargetIdx, isUserHovering, isInView, reduced, updateHandToCurrentTarget]);

  // Keep hand aligned on window resize (only while in view and motion is enabled)
  useEffect(() => {
    if (!isInView || reduced) return;
    window.addEventListener('resize', updateHandToCurrentTarget);
    return () => window.removeEventListener('resize', updateHandToCurrentTarget);
  }, [isInView, reduced, updateHandToCurrentTarget]);

  return (
    <section id="contact" ref={sectionRef} className={styles.section} aria-label="Contact">
      <div
        ref={innerRef}
        className={styles.inner}
        // Mouse only: touch taps emit synthetic mouseenter with no mouseleave, which froze the tour on phones
        onPointerEnter={(e) => e.pointerType === 'mouse' && setIsUserHovering(true)}
        onPointerLeave={(e) => e.pointerType === 'mouse' && setIsUserHovering(false)}
      >
        {/* Floating Smooth Pixel Hand Pointer */}
        <div
          className={styles.handWrapper}
          style={{
            transform: `translate3d(${handPos.x}px, ${handPos.y}px, 0)`,
            opacity: !reduced && handPos.visible && !isUserHovering ? 1 : 0,
          }}
          aria-hidden="true"
        >
          {/* Pixel Click Sparks Burst */}
          {isClicking && (
            <div className={styles.pixelSparkCluster}>
              <span className={`${styles.pixelSpark} ${styles.sparkN}`} />
              <span className={`${styles.pixelSpark} ${styles.sparkE}`} />
              <span className={`${styles.pixelSpark} ${styles.sparkS}`} />
              <span className={`${styles.pixelSpark} ${styles.sparkW}`} />
              <span className={`${styles.pixelSpark} ${styles.sparkNE}`} />
              <span className={`${styles.pixelSpark} ${styles.sparkNW}`} />
            </div>
          )}

          {/* Crisp Retro Pixel Pointer Hand */}
          <svg
            viewBox="0 0 24 28"
            width="34"
            height="40"
            className={`${styles.pixelHandSvg} ${isClicking ? styles.pixelHandClicking : ''}`}
            fill="none"
            style={{ shapeRendering: 'crispEdges' }}
          >
            {/* Pixel Drop Shadow */}
            <g opacity="0.32" transform="translate(1.5, 2)">
              <rect x="7" y="0" width="5" height="15" fill="#000000" />
              <rect x="5" y="14" width="16" height="12" fill="#000000" />
              <rect x="2" y="14" width="4" height="6" fill="#000000" />
            </g>

            {/* Black Pixel Art Outline */}
            <rect x="7" y="0" width="5" height="1" fill="#09090b" />
            <rect x="6" y="1" width="1" height="14" fill="#09090b" />
            <rect x="12" y="1" width="1" height="11" fill="#09090b" />

            <rect x="13" y="10" width="3" height="1" fill="#09090b" />
            <rect x="16" y="11" width="1" height="9" fill="#09090b" />

            <rect x="16" y="12" width="3" height="1" fill="#09090b" />
            <rect x="19" y="13" width="1" height="9" fill="#09090b" />

            <rect x="19" y="15" width="3" height="1" fill="#09090b" />
            <rect x="22" y="16" width="1" height="7" fill="#09090b" />

            <rect x="3" y="13" width="3" height="1" fill="#09090b" />
            <rect x="2" y="14" width="1" height="5" fill="#09090b" />
            <rect x="3" y="19" width="3" height="1" fill="#09090b" />

            <rect x="5" y="19" width="1" height="6" fill="#09090b" />
            <rect x="22" y="23" width="1" height="3" fill="#09090b" />
            <rect x="6" y="26" width="16" height="1" fill="#09090b" />

            {/* Pure White Pixel Fill (Glove) */}
            <rect x="7" y="1" width="5" height="13" fill="#ffffff" />
            <rect x="6" y="14" width="10" height="10" fill="#ffffff" />
            <rect x="3" y="14" width="3" height="5" fill="#ffffff" />
            <rect x="13" y="11" width="3" height="9" fill="#f8fafc" />
            <rect x="16" y="13" width="3" height="8" fill="#f1f5f9" />
            <rect x="19" y="16" width="3" height="7" fill="#e2e8f0" />

            {/* Pixel Knuckle Divider Lines */}
            <rect x="12" y="12" width="1" height="7" fill="#94a3b8" />
            <rect x="15" y="14" width="1" height="6" fill="#94a3b8" />
            <rect x="18" y="17" width="1" height="4" fill="#94a3b8" />

            {/* Pixel Accent Colored Wristband Cuff */}
            <rect x="6" y="24" width="16" height="2" fill="var(--color-accent)" />
          </svg>
        </div>

        <div className={styles.left}>
          <h2 className={styles.title}>Get in Touch</h2>
          <p className={styles.subtitle}>
            Open to engineering roles, security research, and ambitious projects.
            <br />
            Reach out - I reply within 24 hours.
          </p>

          <div className={styles.ctaGroup}>
            <a
              ref={ctaBtnRef}
              href={contactInfo.email.href}
              className={`${styles.ctaBtn} ${
                !reduced && !isUserHovering && activeTargetIdx === 0 && isClicking ? styles.handClickedBtn : ''
              }`}
              aria-label="Send me an email"
            >
              Send me an Email →
            </a>
            <button
              type="button"
              onClick={handleCopyEmail}
              className={styles.copyBtn}
              aria-label="Copy email address to clipboard"
            >
              {copied ? 'Email Copied ✓' : 'Copy Email'}
            </button>
            <span
              role="status"
              aria-live="polite"
              style={{
                position: 'absolute',
                width: '1px',
                height: '1px',
                padding: 0,
                margin: '-1px',
                overflow: 'hidden',
                clip: 'rect(0, 0, 0, 0)',
                whiteSpace: 'nowrap',
                border: 0,
              }}
            >
              {copied ? 'Email address copied to clipboard' : ''}
            </span>
          </div>
        </div>

        <div className={styles.right}>
          <ul className={styles.detailList} role="list">
            {contactDetailsList.map((d, index) => {
              const targetIdxForRow = LINK_TARGET_INDICES[index];
              const isTargeted =
                !reduced && !isUserHovering && targetIdxForRow !== -1 && activeTargetIdx === targetIdxForRow;
              const isThisClicked = isTargeted && isClicking;

              return (
                <li
                  key={d.label}
                  className={`${styles.detailItem} ${
                    isTargeted ? styles.handTargetRow : ''
                  }`}
                >
                  <span className={styles.detailLabel}>{d.label}</span>
                  {d.href ? (
                    <a
                      ref={(el) => {
                        detailLinkRefs.current[index] = el;
                      }}
                      href={d.href}
                      target={d.href.startsWith('mailto') ? undefined : '_blank'}
                      rel={d.href.startsWith('mailto') ? undefined : 'noopener noreferrer'}
                      className={`${styles.detailLink} ${
                        isThisClicked ? styles.handClickedLink : ''
                      }`}
                    >
                      {d.value}
                    </a>
                  ) : (
                    <span className={styles.detailValue}>{d.value}</span>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
