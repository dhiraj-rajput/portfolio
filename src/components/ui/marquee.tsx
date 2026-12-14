import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import styles from './marquee.module.css';

export interface MarqueeProps extends ComponentPropsWithoutRef<'div'> {
  /**
   * Optional CSS class name
   */
  className?: string;
  /**
   * Whether to pause the animation on hover
   * @default false
   */
  pauseOnHover?: boolean;
  /**
   * Content to repeat in the marquee
   */
  children: ReactNode;
  /**
   * The number of times to repeat the children
   * @default 4
   */
  repeat?: number;
  /**
   * Animation duration (e.g. '65s' for relaxed smooth movement)
   * @default '65s'
   */
  duration?: string;
}

export function Marquee({
  className = '',
  pauseOnHover = false,
  children,
  repeat = 4,
  duration = '65s',
  style,
  ...props
}: MarqueeProps) {
  const containerClasses = [
    styles.marquee,
    pauseOnHover ? styles.pauseOnHover : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const combinedStyle = {
    ...style,
    ['--duration' as string]: duration,
  };

  return (
    <div {...props} style={combinedStyle} className={containerClasses}>
      {Array.from({ length: repeat }).map((_, i) => (
        <div key={i} className={styles.marqueeContent} aria-hidden={i > 0}>
          {children}
        </div>
      ))}
    </div>
  );
}
