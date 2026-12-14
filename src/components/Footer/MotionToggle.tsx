import { toggleMotionReduced, useMotionReduced } from '../../hooks/useMotionReduced';
import styles from './Footer.module.css';

/**
 * In-site "Animations: on/off" switch. Persists reduced-motion preference across reloads.
 */
export function MotionToggle() {
  const reduced = useMotionReduced();

  return (
    <button
      type="button"
      className={styles.backToTop}
      onClick={toggleMotionReduced}
      aria-label="Reduce animations"
      aria-pressed={reduced}
    >
      <span>{reduced ? 'Animations: off' : 'Animations: on'}</span>
    </button>
  );
}
