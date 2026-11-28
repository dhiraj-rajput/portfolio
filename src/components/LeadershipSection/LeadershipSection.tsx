import { useState, useEffect, useRef } from 'react';
import { leadershipEntries } from '../../data/experience';
import { useMotionReduced } from '../../hooks/useMotionReduced';
import { AnimalBallSvg } from './AnimalBallSvg';
import { ANIMAL_ORDER } from './animals';
import { SparrowBird } from './SparrowBird';
import styles from './LeadershipSection.module.css';

/**
 * Leadership & Recognition Section
 *
 * Each row is pushed into place like a brick by cute rolling animal balls.
 * Triggers cleanly once on entry so rows never stall or disappear during fast scrolling
 * or when Animations: off is active.
 */
export function LeadershipSection() {
  const reduced = useMotionReduced();
  const [isTriggered, setIsTriggered] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const footerRef = useRef<HTMLDivElement>(null);
  const [birdTrigger, setBirdTrigger] = useState(0);

  useEffect(() => {
    if (reduced) return;
    const el = footerRef.current;
    if (!el) return;

    let timer: ReturnType<typeof setTimeout> | null = null;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            if (timer) clearTimeout(timer);
            timer = setTimeout(() => {
              setBirdTrigger((prev) => prev + 1);
            }, 250);
          } else {
            if (timer) clearTimeout(timer);
          }
        });
      },
      {
        threshold: 0.15,
        rootMargin: '0px 0px -40px 0px',
      }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      if (timer) clearTimeout(timer);
    };
  }, [reduced]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || isTriggered) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setIsTriggered(true);
            observer.disconnect();
            break;
          }
        }
      },
      {
        threshold: 0.05,
        rootMargin: '80px 0px -20px 0px',
      }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [isTriggered]);

  return (
    <section
      id="leadership"
      ref={sectionRef}
      className={styles.section}
      aria-label="Leadership and Recognition"
    >
      <header className={styles.header}>
        <div className={styles.headerRow}>
          <div>
            <h2 className={styles.title}>Leadership &amp; Recognition</h2>
            <p className={styles.subtitle}>
              Hackathon wins, peer-reviewed publications, and industry certifications.
            </p>
          </div>
        </div>
      </header>

      <div className={styles.card}>
        <ul className={styles.list} role="list">
          {leadershipEntries.map((entry, index) => {
            const animalType = ANIMAL_ORDER[index % ANIMAL_ORDER.length];
            const isFromLeft = index % 2 === 0; // Even rows from left, odd rows from right
            const delayMs = index * 120;

            let rowClass = styles.initialHidden;
            if (reduced) {
              rowClass = '';
            } else if (isTriggered) {
              rowClass = isFromLeft ? styles.animateFromLeft : styles.animateFromRight;
            }

            return (
              <li
                key={entry.id}
                className={`${styles.itemWrapper} ${rowClass}`}
                style={{ '--anim-delay': `${delayMs}ms` } as React.CSSProperties}
              >
                {/* Rolling Animal Ball (Stationed in the outer gutter OUTSIDE the card, pushes from the outside!) */}
                <div
                  className={`${styles.animalRoller} ${
                    isFromLeft ? styles.rollerLeft : styles.rollerRight
                  }`}
                  aria-hidden="true"
                >
                  <AnimalBallSvg type={animalType} />
                </div>

                {/* The Certificate / Achievement Row Content (pushed into place like a brick) */}
                <div className={styles.itemContent}>
                  <span className={styles.category}>{entry.category}</span>
                  <span className={styles.entryTitle}>
                    {entry.link ? (
                      <a
                        href={entry.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.entryLink}
                      >
                        {entry.title} ↗
                      </a>
                    ) : (
                      entry.title
                    )}
                  </span>
                  <span className={styles.year}>{entry.year}</span>
                </div>
              </li>
            );
          })}
        </ul>

        {/* Google Drive Repository Link for All Certificates with Perched Sparrow */}
        <div ref={footerRef} className={styles.driveFooter}>
          <div className={styles.driveButtonWrap}>
            <SparrowBird trigger={birdTrigger} />
            <a
              href="https://drive.google.com/drive/folders/1ugIqPA7SVXRZmXlh6HnrGdqVUFpoHeaw?usp=sharing"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.driveButton}
            >
              <span>View All Certificates &amp; Credentials</span>
              <span className={styles.driveArrow}>↗</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
