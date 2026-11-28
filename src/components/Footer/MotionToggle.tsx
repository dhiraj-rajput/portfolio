import { useMotionReduced } from '../../hooks/useMotionReduced';
import styles from './Footer.module.css';

/**
 * In-site "Animations: on/off" switch. Animations are ON by default on every load/refresh;
 * toggling off applies instantly for the current visit without persisting across refreshes.
 */
export function MotionToggle() {
  const reduced = useMotionReduced();

  const toggle = () => {
    const next = !reduced;
    if (next) document.documentElement.setAttribute('data-motion', 'reduced');
    else document.documentElement.removeAttribute('data-motion');
  };

  return (
    <button type="button" className={styles.backToTop} onClick={toggle} aria-pressed={reduced}>
      <span>{reduced ? 'Animations: off' : 'Animations: on'}</span>
    </button>
  );
}
