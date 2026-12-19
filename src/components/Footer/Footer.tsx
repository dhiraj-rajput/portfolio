import { useLocation, useNavigate, Link } from 'react-router-dom';
import { navLinks } from '../../data/navLinks';
import { contactInfo } from '../../data/contact';
import { projects } from '../../data/projects';
import { researchEntries } from '../../data/research';
import { flutterScrollTo } from '../../utils/flutterScroll';
import { assetUrl } from '../../utils/assets';
import styles from './Footer.module.css';
import { MotionToggle } from './MotionToggle';

const PROJECT_SHORT_LABELS: Record<string, string> = {
  'neo-analytics': 'Neo-Analytics',
  bidforge: 'BidForge',
  'blind-navigation-cv': 'VACARS Blind Navigation',
  'raksha-netra': 'RakshaNetra',
  omniscient: 'Omniscient',
  rift: 'RIFT Intrusion Framework',
};

const RESEARCH_SHORT_LABELS: Record<string, string> = {
  'blind-navigation-paper': 'VACARS Paper (Springer Nature)',
  rakshanetra: 'RakshaNetra Research',
  bidforge: 'BidForge Research',
};

const ArrowUpIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <polyline points="18 15 12 9 6 15" />
  </svg>
);

const CURRENT_YEAR = new Date().getFullYear();

export function Footer() {
  const location = useLocation();
  const navigate = useNavigate();
  const isHomePage = location.pathname === '/';

  const resolveHref = (href: string) => {
    if (isHomePage) return href;
    return href === '#home' ? '/' : `/${href}`;
  };

  const scrollToTop = () => {
    flutterScrollTo(0);
  };

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (href.startsWith('#')) {
      e.preventDefault();
      if (!isHomePage) {
        navigate(href === '#home' ? '/' : `/${href}`);
        return;
      }
      const targetId = href.slice(1);
      if (targetId === 'home') {
        flutterScrollTo(0);
        return;
      }
      flutterScrollTo(targetId);
    }
  };

  return (
    <footer className={styles.footer} aria-label="Site Footer">
      <div className={styles.topDivider} />

      <div className={styles.container}>
        {/* Brand & Bio Column */}
        <div className={styles.brandCol}>
          <div className={styles.brandHeader}>
            <Link
              to={resolveHref('#home')}
              onClick={(e) => handleLinkClick(e, '#home')}
              className={styles.logoLink}
              aria-label={isHomePage ? 'Scroll to home' : 'Back to home'}
            >
              <img src={assetUrl('logo.svg')} alt="" aria-hidden="true" width={48} height={27} className={styles.logoImg} />
            </Link>
            <div className={styles.brandText}>
              <p className={styles.brandName}>Dhiraj Rajput</p>
              <p className={styles.brandRole}>Cybersecurity &amp; Full-Stack Engineer</p>
            </div>
          </div>

          <p className={styles.brandDesc}>
            Building secure distributed systems, real-time telemetry, and resilient web software.
          </p>

          <div className={styles.statusPill}>
            <span className={styles.pulseDot} />
            <span>Available for New Roles &amp; Research</span>
          </div>
        </div>

        {/* Quick Navigation Column */}
        <div className={styles.navCol}>
          <p className={styles.colTitle}>Navigation</p>
          <ul className={styles.linkList} role="list">
            {navLinks.map((link) => (
              <li key={link.label}>
                <Link
                  to={resolveHref(link.href)}
                  onClick={(e) => handleLinkClick(e, link.href)}
                  className={styles.footerLink}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Key Works & Research Column */}
        <div className={styles.worksCol}>
          <p className={styles.colTitle}>Featured Research</p>
          <ul className={styles.linkList} role="list">
            <li>
              <a
                href="https://doi.org/10.7759/s44389-026-00265-x"
                target="_blank"
                rel="noopener noreferrer"
                className={styles.footerLink}
              >
                Springer Nature Publication ↗
              </a>
            </li>
            <li>
              <a
                href="https://github.com/dhiraj-rajput/rakshak-pii"
                target="_blank"
                rel="noopener noreferrer"
                className={styles.footerLink}
              >
                RakshaNetra (LLM Privacy) ↗
              </a>
            </li>
            <li>
              <a
                href="https://github.com/dhiraj-rajput/neo-project"
                target="_blank"
                rel="noopener noreferrer"
                className={styles.footerLink}
              >
                Neo-Analytics (Kafka &amp; Spark) ↗
              </a>
            </li>
            <li>
              <a
                href="https://github.com/dhiraj-rajput/rift-agent"
                target="_blank"
                rel="noopener noreferrer"
                className={styles.footerLink}
              >
                RIFT Intrusion Framework ↗
              </a>
            </li>
            <li>
              <a
                href="https://github.com/dhiraj-rajput/BidForge"
                target="_blank"
                rel="noopener noreferrer"
                className={styles.footerLink}
              >
                BidForge (Multi-Agent RFP) ↗
              </a>
            </li>
          </ul>
        </div>

        {/* Connect Column */}
        <div className={styles.connectCol}>
          <p className={styles.colTitle}>Connect</p>
          <ul className={styles.linkList} role="list">
            <li>
              <a
                href={contactInfo.email.href}
                className={styles.footerLink}
              >
                {contactInfo.email.address}
              </a>
            </li>
            <li>
              <a
                href={contactInfo.whatsapp.href}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.footerLink}
              >
                WhatsApp ({contactInfo.whatsapp.display}) ↗
              </a>
            </li>
            <li>
              <a
                href={contactInfo.linkedin.url}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.footerLink}
              >
                LinkedIn ↗
              </a>
            </li>
            <li>
              <a
                href={contactInfo.github.url}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.footerLink}
              >
                GitHub ↗
              </a>
            </li>
            <li>
              <a
                href={assetUrl(contactInfo.resumeFile)}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.footerLink}
              >
                Resume PDF ↗
              </a>
            </li>
          </ul>
        </div>
      </div>

      {/* Case Studies & Research Internal Links Strip */}
      <nav className={styles.caseStudiesBar} aria-label="Projects and Research Case Studies">
        <div className={styles.caseStudiesInner}>
          <div className={styles.caseStudiesGroup}>
            <span className={styles.caseStudiesLabel}>Case Studies</span>
            <ul className={styles.caseStudiesList} role="list">
              {projects.map((project) => (
                <li key={project.id}>
                  <Link
                    to={`/projects/${project.id}/`}
                    className={styles.caseStudyLink}
                  >
                    {PROJECT_SHORT_LABELS[project.id] ?? project.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className={styles.caseStudiesGroup}>
            <span className={styles.caseStudiesLabel}>Research</span>
            <ul className={styles.caseStudiesList} role="list">
              {researchEntries.map((entry) => (
                <li key={entry.id}>
                  <Link
                    to={`/research/${entry.id}/`}
                    className={styles.caseStudyLink}
                  >
                    {RESEARCH_SHORT_LABELS[entry.id] ?? entry.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </nav>

      {/* Bottom Bar */}
      <div className={styles.bottomBar}>
        <div className={styles.bottomInner}>
          <p className={styles.copyright}>
            &copy; <span suppressHydrationWarning>{CURRENT_YEAR}</span> Dhiraj Rajput. Built with React &amp; TypeScript.
          </p>

          <div className={styles.bottomActions}>
          <MotionToggle />
          <button
            type="button"
            onClick={scrollToTop}
            className={styles.backToTop}
            aria-label="Back to top of page"
          >
            <span>Back to top</span>
            <ArrowUpIcon />
          </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
