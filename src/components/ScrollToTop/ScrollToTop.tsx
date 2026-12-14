import { useState, useEffect } from 'react';
import { ArrowUpIcon } from '../icons';
import { flutterScrollTo } from '../../utils/flutterScroll';
import styles from './ScrollToTop.module.css';

/**
 * Floating Back-to-Top Action Button
 *
 * Uses a requestAnimationFrame-throttled passive scroll listener
 * to avoid redundant state updates during fast scrolling.
 */
export function ScrollToTop() {
  const [pastThreshold, setPastThreshold] = useState(false);
  const [footerInView, setFooterInView] = useState(false);

  useEffect(() => {
    let ticking = false;
    let rafId: number | null = null;

    const handleScroll = () => {
      if (!ticking) {
        ticking = true;
        rafId = requestAnimationFrame(() => {
          ticking = false;
          rafId = null;
          const shouldShow = window.scrollY > 320;
          setPastThreshold((prev) => (prev === shouldShow ? prev : shouldShow));
        });
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    const footer = document.querySelector('footer');
    let observer: IntersectionObserver | null = null;
    if (footer && typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        ([entry]) => setFooterInView(entry.isIntersecting),
        { threshold: 0.05 },
      );
      observer.observe(footer);
    }

    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (rafId !== null) cancelAnimationFrame(rafId);
      observer?.disconnect();
    };
  }, []);

  const visible = pastThreshold && !footerInView;

  const scrollToTop = () => {
    flutterScrollTo(0);
  };

  return (
    <button
      type="button"
      onClick={scrollToTop}
      className={`${styles.button} ${visible ? styles.visible : ''}`}
      aria-label="Scroll back to top"
      title="Scroll to top"
      tabIndex={visible ? 0 : -1}
      aria-hidden={!visible}
    >
      <ArrowUpIcon width={18} height={18} aria-hidden="true" />
    </button>
  );
}
