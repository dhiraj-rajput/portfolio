import { Link, useParams } from 'react-router-dom';
import { Head } from 'vite-react-ssg';
import { researchEntries } from '../data/research';
import { projects } from '../data/projects';
import { assetUrl } from '../utils/assets';
import { Navbar } from '../components/Navbar/Navbar';
import { Footer } from '../components/Footer/Footer';
import { ScrollToTop } from '../components/ScrollToTop/ScrollToTop';
import { AutoPlayResearchVideo } from '../components/ResearchSection/AutoPlayResearchVideo';
import { ArrowUpRightIcon, LinkIcon } from '../components/icons';
import { useOffscreenPause } from '../hooks/useOffscreenPause';
import { useAssetShield } from '../hooks/useAssetShield';
import { useAutoPerformanceTier } from '../hooks/usePerformanceTier';
import type { ResearchEntry } from '../types';
import styles from './DetailPage.module.css';

const SITE_URL = 'https://djphantom.tech';

const RELATED_PROJECT_MAP: Record<string, string> = {
  'blind-navigation-paper': 'blind-navigation-cv',
  rakshanetra: 'raksha-netra',
  bidforge: 'bidforge',
};

function buildMetaDescription(entry: ResearchEntry): string {
  const base = `${entry.description}`;
  if (base.length >= 140 && base.length <= 160) return base;
  if (base.length > 160) return `${base.slice(0, 157).trimEnd()}...`;

  const enriched = `${entry.venue} (${entry.year}): ${base}`;
  if (enriched.length <= 160) return enriched;
  return `${enriched.slice(0, 157).trimEnd()}...`;
}

export function ResearchDetailPage() {
  useOffscreenPause();
  useAutoPerformanceTier();
  useAssetShield();

  const { slug } = useParams<{ slug: string }>();
  const entry = researchEntries.find((r) => r.id === slug);

  if (!entry) {
    return (
      <>
        <Head>
          <title>Research Not Found | Dhiraj Rajput Portfolio</title>
          <meta name="robots" content="noindex" />
        </Head>
        <a href="#main" className={styles.skipLink}>
          Skip to content
        </a>
        <div className={styles.page} data-page>
          <div className={styles.backgroundGrid} aria-hidden="true" />
          <Navbar />
          <main id="main" tabIndex={-1} className={styles.main}>
            <section className={styles.notFound} aria-label="Research entry not found">
              <span className={styles.notFoundCode}>404 · Not Found</span>
              <h1 className={styles.notFoundTitle}>Research entry not found</h1>
              <p className={styles.notFoundDesc}>
                The research publication or framework you requested could not be found. Return to
                the portfolio to browse all publications and applied research.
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

  const canonicalUrl = `${SITE_URL}/research/${entry.id}/`;
  const pageTitle = `${entry.title} | Dhiraj Rajput Research`;
  const metaDescription = buildMetaDescription(entry);
  const ogImage = entry.image ? `${SITE_URL}${entry.image}` : undefined;
  const relatedProjectId = RELATED_PROJECT_MAP[entry.id];
  const relatedProject = relatedProjectId
    ? projects.find((p) => p.id === relatedProjectId)
    : undefined;
  const otherResearch = researchEntries.filter((r) => r.id !== entry.id);

  const isScholarly = entry.id === 'blind-navigation-paper';
  const articleSchema: Record<string, unknown> = {
    '@type': isScholarly ? 'ScholarlyArticle' : 'TechArticle',
    headline: entry.title,
    description: entry.description,
    url: canonicalUrl,
    datePublished: entry.year,
    keywords: entry.tags.join(', '),
    author: { '@id': `${SITE_URL}/#person` },
  };

  if (entry.link && entry.link !== '#') {
    articleSchema.sameAs = entry.link;
  }
  if (ogImage) {
    articleSchema.image = ogImage;
  }
  if (isScholarly) {
    articleSchema.isPartOf = {
      '@type': 'Periodical',
      name: 'Cureus Journal of Computer Science',
      publisher: {
        '@type': 'Organization',
        name: 'Springer Nature',
      },
    };
  }

  const graph: Record<string, unknown>[] = [
    {
      '@type': 'BreadcrumbList',
      name: `${entry.title} Breadcrumb`,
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
          name: 'Research',
          item: `${SITE_URL}/#research`,
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: entry.title,
          item: canonicalUrl,
        },
      ],
    },
    articleSchema,
  ];

  if (entry.videoUrl) {
    graph.push({
      '@type': 'VideoObject',
      name: entry.videoCaption || entry.title,
      description: entry.description,
      thumbnailUrl: 'https://djphantom.tech/og.png',
      uploadDate: '2026-09-07T00:00:00+05:30',
      duration: 'PT10S',
      contentUrl: 'https://djphantom.tech/vacars.mp4',
      embedUrl: canonicalUrl,
      author: { '@id': `${SITE_URL}/#person` },
    });
  }

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': graph,
  };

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
        {ogImage && <meta property="og:image" content={ogImage} />}
        <meta name="twitter:title" content={pageTitle} />
        <meta name="twitter:description" content={metaDescription} />
        {ogImage && <meta name="twitter:image" content={ogImage} />}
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
            <Link to="/#research" className={styles.breadcrumbLink}>
              Research
            </Link>
            <span className={styles.breadcrumbSep} aria-hidden="true">
              /
            </span>
            <span className={styles.breadcrumbCurrent} aria-current="page">
              {entry.title}
            </span>
          </nav>

          <article className={styles.article}>
            <div
              className={`${styles.articleGlow} ${styles.articleGlowResearch}`}
              aria-hidden="true"
            />

            <header className={styles.header}>
              <div className={styles.metaRow}>
                <span className={`${styles.categoryBadge} ${styles.categoryBadgeResearch}`}>
                  {entry.category}
                </span>
                <span className={styles.yearBadge}>{entry.year}</span>
              </div>

              <p className={styles.venueText}>{entry.venue}</p>
              <h1 className={styles.title}>{entry.title}</h1>

              <div className={styles.byline}>
                <span className={styles.bylineAuthor}>Dhiraj Rajput</span>
                <span className={styles.bylineDot} aria-hidden="true">
                  ·
                </span>
                <span>{entry.venue}</span>
              </div>

              <p className={styles.lead}>{entry.description}</p>
            </header>

            {(entry.videoUrl || entry.image) && (
              <>
                <hr className={styles.divider} />
                <section className={styles.sectionBlock} aria-label="Research demonstration media">
                  <h2 className={styles.sectionHeading}>
                    {entry.videoUrl ? 'Live Demonstration' : 'Architecture & Visual Preview'}
                  </h2>

                  {entry.videoUrl ? (
                    <AutoPlayResearchVideo
                      src={assetUrl(entry.videoUrl)}
                      poster={entry.videoPoster ? assetUrl(entry.videoPoster) : undefined}
                      caption={entry.videoCaption}
                    />
                  ) : entry.image ? (
                    <figure className={styles.mediaBlock}>
                      <img
                        src={assetUrl(entry.image)}
                        alt={`${entry.title} Preview`}
                        width={entry.imageWidth}
                        height={entry.imageHeight}
                        className={styles.mediaImage}
                        loading="eager"
                        decoding="async"
                      />
                      <figcaption className={styles.mediaCaption}>
                        {entry.title} - Visual Architecture Overview
                      </figcaption>
                    </figure>
                  ) : null}
                </section>
              </>
            )}

            <hr className={styles.divider} />

            {entry.overview && (
              <section className={styles.sectionBlock} aria-labelledby="research-overview-heading">
                <h2 id="research-overview-heading" className={styles.sectionHeading}>
                  Overview
                </h2>
                <p className={styles.lead}>{entry.overview}</p>
              </section>
            )}

            {entry.architecture && entry.architecture.length > 0 && (
              <section className={styles.sectionBlock} aria-labelledby="research-architecture-heading">
                <h2 id="research-architecture-heading" className={styles.sectionHeading}>
                  System Architecture &amp; Implementation
                </h2>
                <ul className={styles.highlightsList}>
                  {entry.architecture.map((item) => (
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

            {entry.impact && (
              <aside className={styles.relatedBanner} aria-labelledby="research-impact-heading">
                <div className={styles.relatedText}>
                  <h2 id="research-impact-heading" className={styles.relatedEyebrow}>
                    Engineering Impact
                  </h2>
                  <p className={styles.lead}>{entry.impact}</p>
                </div>
              </aside>
            )}

            <section className={styles.sectionBlock} aria-labelledby="research-tags-heading">
              <h2 id="research-tags-heading" className={styles.sectionHeading}>
                Research Topics &amp; Keywords
              </h2>
              <ul className={styles.tagList}>
                {entry.tags.map((tag) => (
                  <li key={tag} className={styles.tag}>
                    {tag}
                  </li>
                ))}
              </ul>
            </section>

            <div className={styles.actionsRow}>
              {entry.link && entry.link !== '#' && (
                <a
                  href={entry.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.btnPrimary}
                >
                  <LinkIcon width={17} height={17} aria-hidden="true" />
                  <span>{entry.actionLabel || 'View Project ↗'}</span>
                </a>
              )}

              <Link to="/#research" className={styles.btnGhost}>
                ← Back to Research
              </Link>
            </div>

            {relatedProject && (
              <Link to={`/projects/${relatedProject.id}`} className={styles.relatedBanner}>
                <div className={styles.relatedText}>
                  <span className={styles.relatedEyebrow}>Engineering Case Study</span>
                  <span className={styles.relatedTitle}>{relatedProject.title}</span>
                </div>
                <ArrowUpRightIcon width={20} height={20} className={styles.relatedArrow} aria-hidden="true" />
              </Link>
            )}
          </article>

          <section className={styles.moreSection} aria-labelledby="more-research-heading">
            <div className={styles.moreHeader}>
              <h2 id="more-research-heading" className={styles.moreHeading}>
                More Research
              </h2>
              <Link to="/#research" className={styles.moreAllLink}>
                View all on home →
              </Link>
            </div>

            <div className={styles.moreGrid}>
              {otherResearch.map((other) => (
                <Link
                  key={other.id}
                  to={`/research/${other.id}`}
                  className={styles.moreCard}
                >
                  <div className={styles.moreCardMeta}>
                    <span className={`${styles.moreCardCategory} ${styles.moreCardCategoryResearch}`}>
                      {other.category}
                    </span>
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
