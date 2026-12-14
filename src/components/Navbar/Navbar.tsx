import { useState, useEffect, useRef, startTransition } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useScrollLock } from '../../hooks/useScrollLock';
import { MenuIcon, CloseIcon } from '../icons';
import { navLinks } from '../../data/navLinks';
import { contactInfo } from '../../data/contact';
import { ThemeToggle } from '../ThemeToggle/ThemeToggle';
import { flutterScrollTo } from '../../utils/flutterScroll';
import { assetUrl } from '../../utils/assets';
import { GithubIcon, LinkedinIcon, ResumeIcon, WhatsAppSvg } from './SocialIcons';
import styles from './Navbar.module.css';

const SECTION_IDS = [
  'contact',
  'beyond',
  'leadership',
  'research',
  'projects',
  'expertise',
  'experience',
  'about',
];

/**
 * Responsive top navigation bar with RAF-throttled scroll spy,
 * desktop expandable socials, and accessible mobile drawer.
 */
export function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const isHomePage = location.pathname === '/';

  const [activeSection, setActiveSection] = useState<string>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  const hamburgerRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const restoreFocusRef = useRef<boolean>(true);
  const navScrollRafRef = useRef<number | null>(null);

  const resolveHref = (href: string) => {
    if (isHomePage) return href;
    return href === '#home' ? '/' : `/${href}`;
  };

  // Active section tracking: section offsets are cached (no layout reads while scrolling)
  useEffect(() => {
    if (!isHomePage) {
      const routeSection = location.pathname.startsWith('/projects')
        ? 'projects'
        : location.pathname.startsWith('/research')
          ? 'research'
          : '';
      startTransition(() => setActiveSection((prev) => (prev === routeSection ? prev : routeSection)));
      return;
    }

    let ticking = false;
    let rafId: number | null = null;
    let tops: Array<{ id: string; top: number }> = [];

    const measure = () => {
      tops = [];
      for (const id of SECTION_IDS) {
        const el = document.getElementById(id);
        if (el) tops.push({ id, top: el.getBoundingClientRect().top + window.scrollY });
      }
    };

    const evaluateActiveSection = () => {
      ticking = false;
      rafId = null;
      if (window.scrollY < 200) {
        startTransition(() => setActiveSection((prev) => (prev === 'home' ? prev : 'home')));
        return;
      }
      const triggerLine = window.scrollY + 160;
      for (const { id, top } of tops) {
        if (triggerLine >= top) {
          startTransition(() => setActiveSection((prev) => (prev === id ? prev : id)));
          return;
        }
      }
    };

    const handleScroll = () => {
      if (!ticking) {
        ticking = true;
        rafId = requestAnimationFrame(evaluateActiveSection);
      }
    };

    measure();
    const resizeObserver = new ResizeObserver(() => {
      measure();
      evaluateActiveSection();
    });
    resizeObserver.observe(document.body);

    window.addEventListener('scroll', handleScroll, { passive: true });
    evaluateActiveSection();
    return () => {
      window.removeEventListener('scroll', handleScroll);
      resizeObserver.disconnect();
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (navScrollRafRef.current !== null) {
        cancelAnimationFrame(navScrollRafRef.current);
        navScrollRafRef.current = null;
      }
    };
  }, [isHomePage, location.pathname]);

  // Auto-close the mobile drawer if viewport resizes across the desktop breakpoint
  useEffect(() => {
    if (!mobileMenuOpen || typeof window === 'undefined') return;
    const mq = window.matchMedia('(min-width: 1181px)');
    const onMatch = (e: MediaQueryListEvent) => {
      if (e.matches) {
        restoreFocusRef.current = false;
        setMobileMenuOpen(false);
      }
    };
    mq.addEventListener('change', onMatch);
    return () => mq.removeEventListener('change', onMatch);
  }, [mobileMenuOpen]);

  // Lock page scroll while the mobile drawer is open
  useScrollLock(mobileMenuOpen);

  // Drawer: Escape closes, Tab is trapped across drawer + Close toggle button
  useEffect(() => {
    if (!mobileMenuOpen) return;
    restoreFocusRef.current = true;
    const drawer = drawerRef.current;
    const toggle = hamburgerRef.current;
    const focusables = () => {
      const inner = Array.from(
        drawer?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])') ?? [],
      );
      return toggle ? [toggle, ...inner] : inner;
    };
    drawer?.querySelector<HTMLElement>('a[href], button:not([disabled])')?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
        return;
      }
      if (e.key !== 'Tab') return;
      const items = focusables();
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      if (restoreFocusRef.current) {
        toggle?.focus({ preventScroll: true });
      }
    };
  }, [mobileMenuOpen]);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (href.startsWith('#')) {
      e.preventDefault();
      const targetId = href.slice(1);
      const wasOpen = mobileMenuOpen;
      if (wasOpen) {
        restoreFocusRef.current = false;
        setMobileMenuOpen(false);
      }

      if (!isHomePage) {
        navigate(href === '#home' ? '/' : `/${href}`);
        return;
      }

      setActiveSection(targetId);

      const runScroll = () => {
        if (targetId === 'home') {
          flutterScrollTo(0);
          return;
        }
        flutterScrollTo(targetId);
      };

      // Defer one frame when closing drawer so useScrollLock unlocks overflow first
      if (wasOpen) {
        if (navScrollRafRef.current !== null) cancelAnimationFrame(navScrollRafRef.current);
        navScrollRafRef.current = requestAnimationFrame(() => {
          navScrollRafRef.current = null;
          runScroll();
        });
      } else {
        runScroll();
      }
    }
  };

  return (
    <>
      <header className={styles.wrapper}>
        <div className={styles.inner}>
          {/* Logo */}
          <a
            href={resolveHref('#home')}
            onClick={(e) => handleNavClick(e, '#home')}
            className={styles.logo}
            aria-label="Dhiraj Rajput Home"
          >
            <img src={assetUrl('logo.svg')} alt="" aria-hidden="true" width={56} height={31} className={styles.logoImg} />
          </a>

          {/* Desktop Navigation Links */}
          <nav className={styles.desktopNav} aria-label="Main navigation">
            {navLinks.map((link) => {
              const targetId = link.href.replace(/^#/, '');
              const isActive = activeSection === targetId;
              return (
                <a
                  key={link.label}
                  href={resolveHref(link.href)}
                  onClick={(e) => handleNavClick(e, link.href)}
                  className={isActive ? styles.linkActive : styles.link}
                  aria-current={isActive ? 'location' : undefined}
                >
                  {link.label}
                </a>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className={styles.rightActions}>
            {/* Resume Button */}
            <a
              href={assetUrl(contactInfo.resumeFile)}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.resumeButton}
              aria-label="Download Resume PDF"
              title="Download Resume PDF"
            >
              <ResumeIcon />
              <span>Resume</span>
            </a>

            {/* Desktop-only expandable social icons */}
            <div className={styles.desktopSocials}>
              {/* GitHub */}
              <a
                href={contactInfo.github.url}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.expandableButton}
                aria-label="GitHub Profile"
                title="View GitHub Profile"
              >
                <GithubIcon />
                <span className={styles.expandLabel}>GitHub</span>
              </a>

              {/* LinkedIn */}
              <a
                href={contactInfo.linkedin.url}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.expandableButton}
                aria-label="LinkedIn Profile"
                title="Connect on LinkedIn"
              >
                <LinkedinIcon />
                <span className={styles.expandLabel}>LinkedIn</span>
              </a>

              {/* WhatsApp */}
              <a
                href={contactInfo.whatsapp.href}
                target="_blank"
                rel="noopener noreferrer"
                className={`${styles.expandableButton} ${styles.whatsappExpandable}`}
                aria-label="Contact on WhatsApp"
                title="Chat on WhatsApp"
              >
                <WhatsAppSvg />
                <span className={styles.expandLabel}>WhatsApp</span>
              </a>
            </div>

            {/* Theme Toggle Button */}
            <ThemeToggle />

            {/* Mobile Hamburger Menu Toggle Button */}
            <button
              type="button"
              ref={hamburgerRef}
              className={styles.hamburgerBtn}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <CloseIcon width={20} height={20} aria-hidden="true" /> : <MenuIcon width={20} height={20} aria-hidden="true" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div className={styles.mobileBackdrop} onClick={() => setMobileMenuOpen(false)}>
          <div
            ref={drawerRef}
            className={styles.mobileDrawer}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation"
          >
            {/* Mobile Nav Links */}
            <nav className={styles.mobileNavList} aria-label="Mobile navigation">
              {navLinks.map((link) => {
                const targetId = link.href.replace(/^#/, '');
                const isActive = activeSection === targetId;
                return (
                  <a
                    key={link.label}
                    href={resolveHref(link.href)}
                    onClick={(e) => handleNavClick(e, link.href)}
                    className={`${styles.mobileNavLink} ${isActive ? styles.mobileNavLinkActive : ''}`}
                    aria-current={isActive ? 'location' : undefined}
                  >
                    <span>{link.label}</span>
                    {isActive && <span className={styles.activeDot} />}
                  </a>
                );
              })}
            </nav>

            <div className={styles.mobileDivider} />

            {/* Mobile Quick Social & Contact Cards */}
            <div className={styles.mobileDrawerFooter}>
              <p className={styles.mobileDrawerTitle}>Get In Touch</p>
              <div className={styles.mobileSocialGrid}>
                <a
                  href={contactInfo.github.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.mobileSocialCard}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <GithubIcon />
                  <span>GitHub</span>
                </a>

                <a
                  href={contactInfo.linkedin.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.mobileSocialCard}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <LinkedinIcon />
                  <span>LinkedIn</span>
                </a>

                <a
                  href={contactInfo.whatsapp.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${styles.mobileSocialCard} ${styles.mobileWhatsappCard}`}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <WhatsAppSvg />
                  <span>WhatsApp</span>
                </a>

                <a
                  href={assetUrl(contactInfo.resumeFile)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.mobileSocialCard}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <ResumeIcon />
                  <span>Resume</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
