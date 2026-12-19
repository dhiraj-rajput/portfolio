import { Link, useParams } from 'react-router-dom';
import { Head } from 'vite-react-ssg';
import { projects } from '../data/projects';
import { researchEntries } from '../data/research';
import { Navbar } from '../components/Navbar/Navbar';
import { Footer } from '../components/Footer/Footer';
import { ScrollToTop } from '../components/ScrollToTop/ScrollToTop';
import { ArrowUpRightIcon, CodeIcon, LinkIcon } from '../components/icons';
import { useOffscreenPause } from '../hooks/useOffscreenPause';
import { useAssetShield } from '../hooks/useAssetShield';
import { useAutoPerformanceTier } from '../hooks/usePerformanceTier';
import type { Project } from '../types';
import styles from './DetailPage.module.css';

const SITE_URL = 'https://djphantom.tech';

const RELATED_RESEARCH_MAP: Record<string, string> = {
  'blind-navigation-cv': 'blind-navigation-paper',
  'raksha-netra': 'rakshanetra',
  bidforge: 'bidforge',
};

function buildMetaDescription(project: Project): string {
  const base = `${project.title} by Dhiraj Rajput: ${project.description}`;
  if (base.length >= 140 && base.length <= 160) return base;
  if (base.length > 160) return `${base.slice(0, 157).trimEnd()}...`;

  const stack = (project.toolsUsed || project.tags).slice(0, 4).join(', ');
  const enriched = `${base} Built with ${stack}.`;
  if (enriched.length <= 160) return enriched;
  return `${enriched.slice(0, 157).trimEnd()}...`;
}

export function ProjectDetailPage() {
  useOffscreenPause();
  useAutoPerformanceTier();
  useAssetShield();

  const { slug } = useParams<{ slug: string }>();
  const project = projects.find((p) => p.id === slug);

  if (!project) {
    return (
      <>
        <Head>
          <title>Project Not Found | Dhiraj Rajput Portfolio</title>
          <meta name="robots" content="noindex" />
        </Head>
        <a href="#main" className={styles.skipLink}>
          Skip to content
        </a>
        <div className={styles.page} data-page>
          <div className={styles.backgroundGrid} aria-hidden="true" />
          <Navbar />
          <main id="main" tabIndex={-1} className={styles.main}>
            <section className={styles.notFound} aria-label="Project not found">
              <span className={styles.notFoundCode}>404 · Not Found</span>
              <h1 className={styles.notFoundTitle}>Project not found</h1>
              <p className={styles.notFoundDesc}>
                The project you are looking for does not exist or may have been moved. Explore the
                full portfolio to view all engineered systems and publications.
              </p>
              <Link to="/" className={styles.btnPrimary}>
                ← Back to Portfolio
              </Link>
            </section>
          </main>
          <Footer />
          <ScrollToTop />
        </div>
      </>
    );
  }

  const canonicalUrl = `${SITE_URL}/projects/${project.id}/`;
  const pageTitle = `${project.title} | Dhiraj Rajput Portfolio`;
  const metaDescription = buildMetaDescription(project);
  const tools = project.toolsUsed || project.tags;
  const relatedResearchId = RELATED_RESEARCH_MAP[project.id];
  const relatedResearch = relatedResearchId
    ? researchEntries.find((entry) => entry.id === relatedResearchId)
    : undefined;
  const otherProjects = projects.filter((p) => p.id !== project.id);

  const isTechArticle = project.id === 'blind-navigation-cv';
  const primarySchema = isTechArticle
    ? {
        '@type': 'TechArticle',
        headline: project.title,
        description: project.description,
        url: canonicalUrl,
        datePublished: project.year,
        keywords: tools.join(', '),
        sameAs: project.liveUrl,
        author: { '@id': `${SITE_URL}/#person` },
      }
    : {
        '@type': 'SoftwareSourceCode',
        name: project.title,
        description: project.description,
        url: canonicalUrl,
        codeRepository: project.githubUrl,
        applicationCategory: project.category,
        programmingLanguage: tools,
        keywords: project.tags.join(', '),
        author: { '@id': `${SITE_URL}/#person` },
      };

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        name: `${project.title} Breadcrumb`,
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: `${SITE_URL}/`,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Projects',
            item: `${SITE_URL}/#projects`,
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: project.title,
            item: canonicalUrl,
          },
        ],
      },
      primarySchema,
    ],
  };

  const isDoiLink = Boolean(project.liveUrl && project.liveUrl.includes('doi.org'));

  return (
    <>
      <Head>
        <title>{pageTitle}</title>
        <meta name="description" content={metaDescription} />
        <link rel="canonical" href={canonicalUrl} />
        <meta property="og:type" content="article" />
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={metaDescription} />
        <meta property="og:url" content={canonicalUrl} />
        <meta name="twitter:title" content={pageTitle} />
        <meta name="twitter:description" content={metaDescription} />
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      </Head>

      <a href="#main" className={styles.skipLink}>
        Skip to content
      </a>

      <div className={styles.page} data-page>
        <div className={styles.backgroundGrid} aria-hidden="true" />
        <Navbar />

        <main id="main" tabIndex={-1} className={styles.main}>
          <nav className={styles.breadcrumb} aria-label="Breadcrumb">
            <Link to="/" className={styles.breadcrumbLink}>
              Home
            </Link>
            <span className={styles.breadcrumbSep} aria-hidden="true">
              /
            </span>
            <Link to="/#projects" className={styles.breadcrumbLink}>
              Projects
            </Link>
            <span className={styles.breadcrumbSep} aria-hidden="true">
              /
            </span>
            <span className={styles.breadcrumbCurrent} aria-current="page">
              {project.title}
            </span>
          </nav>

          <article className={styles.article}>
            <div className={styles.articleGlow} aria-hidden="true" />

            <header className={styles.header}>
              <div className={styles.metaRow}>
                <span className={styles.categoryBadge}>{project.category}</span>
                <span className={styles.yearBadge}>{project.year}</span>
              </div>

              <h1 className={styles.title}>{project.title}</h1>

              <div className={styles.byline}>
                <span className={styles.bylineAuthor}>Dhiraj Rajput</span>
                <span className={styles.bylineDot} aria-hidden="true">
                  ·
                </span>
                <span>Systems &amp; AI Engineering Project</span>
              </div>

              <p className={styles.lead}>{project.description}</p>
            </header>

            <hr className={styles.divider} />

            {project.overview && (
              <section className={styles.sectionBlock} aria-labelledby="overview-heading">
                <h2 id="overview-heading" className={styles.sectionHeading}>
                  Overview
                </h2>
                <p className={styles.lead}>{project.overview}</p>
              </section>
            )}

            {project.architecture && project.architecture.length > 0 && (
              <section className={styles.sectionBlock} aria-labelledby="architecture-heading">
                <h2 id="architecture-heading" className={styles.sectionHeading}>
                  System Architecture &amp; Implementation
                </h2>
                <ul className={styles.highlightsList}>
                  {project.architecture.map((item) => (
                    <li key={item} className={styles.highlightItem}>
                      <span className={styles.highlightBullet} aria-hidden="true">
                        ▹
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {project.highlights && project.highlights.length > 0 && (
              <section className={styles.sectionBlock} aria-labelledby="highlights-heading">
                <h2 id="highlights-heading" className={styles.sectionHeading}>
                  Architecture &amp; Key Highlights
                </h2>
                <ul className={styles.highlightsList}>
                  {project.highlights.map((item) => (
                    <li key={item} className={styles.highlightItem}>
                      <span className={styles.highlightBullet} aria-hidden="true">
                        ▹
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {project.impact && (
              <aside className={styles.relatedBanner} aria-labelledby="impact-heading">
                <div className={styles.relatedText}>
                  <h2 id="impact-heading" className={styles.relatedEyebrow}>
                    Engineering Impact
                  </h2>
                  <p className={styles.lead}>{project.impact}</p>
                </div>
              </aside>
            )}

            <section className={styles.sectionBlock} aria-labelledby="tech-heading">
              <h2 id="tech-heading" className={styles.sectionHeading}>
                Technologies &amp; Tools
              </h2>
              <ul className={styles.tagList}>
                {tools.map((tool) => (
                  <li key={tool} className={styles.tag}>
                    {tool}
                  </li>
                ))}
              </ul>
            </section>

            <div className={styles.actionsRow}>
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.btnPrimary}
                >
                  <CodeIcon width={17} height={17} aria-hidden="true" />
                  <span>View GitHub Repository</span>
                </a>
              )}

              {project.liveUrl && project.liveUrl !== '#' && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.btnSecondary}
                >
                  <LinkIcon width={17} height={17} aria-hidden="true" />
                  <span>{isDoiLink ? 'Read Published Paper (DOI)' : 'View Live Demo'}</span>
                </a>
              )}

              <Link to="/#projects" className={styles.btnGhost}>
                ← Back to Portfolio
              </Link>
            </div>

            {relatedResearch && (
              <Link to={`/research/${relatedResearch.id}`} className={styles.relatedBanner}>
                <div className={styles.relatedText}>
                  <span className={styles.relatedEyebrow}>Related Research &amp; Publication</span>
                  <span className={styles.relatedTitle}>{relatedResearch.title}</span>
                </div>
                <ArrowUpRightIcon width={20} height={20} className={styles.relatedArrow} aria-hidden="true" />
              </Link>
            )}
          </article>

          <section className={styles.moreSection} aria-labelledby="more-projects-heading">
            <div className={styles.moreHeader}>
              <h2 id="more-projects-heading" className={styles.moreHeading}>
                More Projects
              </h2>
              <Link to="/#projects" className={styles.moreAllLink}>
                View all on home →
              </Link>
            </div>

            <div className={styles.moreGrid}>
              {otherProjects.map((other) => (
                <Link
                  key={other.id}
                  to={`/projects/${other.id}`}
                  className={styles.moreCard}
                >
                  <div className={styles.moreCardMeta}>
                    <span className={styles.moreCardCategory}>{other.category}</span>
                    <span>{other.year}</span>
                  </div>
                  <h3 className={styles.moreCardTitle}>{other.title}</h3>
                  <p className={styles.moreCardDesc}>{other.description}</p>
                </Link>
              ))}
            </div>
          </section>
        </main>

        <Footer />
        <ScrollToTop />
      </div>
    </>
  );
}
