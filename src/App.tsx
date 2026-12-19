import { Head } from 'vite-react-ssg';
import { LoadingScreen } from './components/LoadingScreen/LoadingScreen';
import { Navbar } from './components/Navbar/Navbar';
import { Hero } from './components/Hero/Hero';
import { TechStack } from './components/TechStack/TechStack';
import { AboutSection } from './components/AboutSection/AboutSection';
import { ExperienceSection } from './components/ExperienceSection/ExperienceSection';
import { TechExpertiseSection } from './components/TechExpertiseSection/TechExpertiseSection';
import { ProjectsSection } from './components/ProjectsSection/ProjectsSection';
import { ResearchSection } from './components/ResearchSection/ResearchSection';
import { LeadershipSection } from './components/LeadershipSection/LeadershipSection';
import { BeyondSection } from './components/BeyondSection/BeyondSection';
import { ArtSection } from './components/ArtSection/ArtSection';
import { ContactSection } from './components/ContactSection/ContactSection';
import { MeteorShower } from './components/MeteorShower/MeteorShower';
import { Footer } from './components/Footer/Footer';
import { ScrollToTop } from './components/ScrollToTop/ScrollToTop';
import { useOffscreenPause } from './hooks/useOffscreenPause';
import { useAssetShield } from './hooks/useAssetShield';
import { useAutoPerformanceTier } from './hooks/usePerformanceTier';
import styles from './App.module.css';

const HOME_JSON_LD = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'ProfilePage',
      '@id': 'https://djphantom.tech/#profilepage',
      dateCreated: '2026-01-01T00:00:00+05:30',
      dateModified: '2026-12-19T12:00:00+05:30',
      url: 'https://djphantom.tech/',
      name: 'Dhiraj Rajput Portfolio',
      description:
        'Personal portfolio of Dhiraj Rajput, Cybersecurity & Full-Stack Engineer and published researcher in Springer Nature.',
      isPartOf: {
        '@id': 'https://djphantom.tech/#website',
      },
      about: {
        '@id': 'https://djphantom.tech/#person',
      },
      mainEntity: {
        '@id': 'https://djphantom.tech/#person',
      },
      speakable: {
        '@type': 'SpeakableSpecification',
        cssSelector: ['#hero-summary', '#about'],
      },
      hasPart: [
        {
          '@type': 'ScholarlyArticle',
          '@id': 'https://doi.org/10.7759/s44389-026-00265-x',
          headline:
            'Integrating Computer Vision and Large Language Models for Real-Time Blind Navigation',
          inLanguage: 'en',
          isAccessibleForFree: true,
          author: {
            '@id': 'https://djphantom.tech/#person',
          },
          publisher: {
            '@type': 'Organization',
            name: 'Cureus Journal of Computer Science - Springer Nature',
            url: 'https://www.springernature.com',
          },
          datePublished: '2026',
          url: 'https://doi.org/10.7759/s44389-026-00265-x',
          sameAs: 'https://doi.org/10.7759/s44389-026-00265-x',
          keywords: [
            'Computer Vision',
            'Large Language Models',
            'Edge Computing',
            'Assistive Technology',
            'Raspberry Pi',
            'Blind Navigation',
          ],
          description:
            'Wearable assistive device pairing Raspberry Pi edge computer vision with multimodal LLM reasoning, achieving 0.6s wake-word latency, 93% speech accuracy, and 88% real-time obstacle detection.',
        },
      ],
    },
    {
      '@type': 'ItemList',
      '@id': 'https://djphantom.tech/#projects-list',
      name: 'Featured Software Engineering Projects by Dhiraj Rajput',
      numberOfItems: 6,
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          item: {
            '@type': 'SoftwareSourceCode',
            name: 'Neo-Analytics',
            author: {
              '@id': 'https://djphantom.tech/#person',
            },
            codeRepository: 'https://github.com/dhiraj-rajput/neo-project',
            programmingLanguage: ['Python', 'TypeScript'],
            keywords: [
              'Kafka',
              'Spark',
              'TimescaleDB',
              'FastAPI',
              'Next.js 3D',
              'Grafana',
              'Docker',
            ],
            description:
              'Dockerized streaming pipeline ingesting NASA NeoWs close-approach data through Kafka and Spark into TimescaleDB, enriched with JPL and ESA APIs and served via FastAPI, Next.js 3D, and Grafana.',
          },
        },
        {
          '@type': 'ListItem',
          position: 2,
          item: {
            '@type': 'SoftwareSourceCode',
            name: 'BidForge',
            author: {
              '@id': 'https://djphantom.tech/#person',
            },
            codeRepository: 'https://github.com/dhiraj-rajput/BidForge',
            programmingLanguage: ['TypeScript'],
            keywords: [
              'LangChain',
              'Gemma4',
              'RAG',
              'MongoDB Atlas Vector Search',
              'AWS S3',
            ],
            description:
              'Five-agent LLM pipeline with LangChain and Gemma4 that parses RFPs, matches line items with RAG on MongoDB Atlas Vector Search, benchmarks pricing, and drafts proposals to AWS S3.',
          },
        },
        {
          '@type': 'ListItem',
          position: 3,
          item: {
            '@type': 'SoftwareSourceCode',
            name: 'RakshaNetra',
            author: {
              '@id': 'https://djphantom.tech/#person',
            },
            codeRepository: 'https://github.com/dhiraj-rajput/rakshak-pii',
            programmingLanguage: ['TypeScript'],
            keywords: [
              'Next.js',
              'ONNX',
              'Chrome Extension (Manifest V3)',
              'OCR',
              'PII Redaction',
            ],
            description:
              'Client-edge privacy layer: Manifest V3 Chrome extension using local ONNX NER, regex rules, and OCR to redact PII before reaching LLM sites, paired with an enterprise Next.js dashboard.',
          },
        },
        {
          '@type': 'ListItem',
          position: 4,
          item: {
            '@type': 'SoftwareSourceCode',
            name: 'Omniscient',
            author: {
              '@id': 'https://djphantom.tech/#person',
            },
            codeRepository: 'https://github.com/dhiraj-rajput/Omniscient',
            programmingLanguage: ['Python', 'TypeScript'],
            keywords: ['Django', 'React', 'LLaMA', 'WebSockets'],
            description:
              'Collaborative task and workflow platform with local LLaMA triage, RBAC, and real-time WebSockets.',
          },
        },
        {
          '@type': 'ListItem',
          position: 5,
          item: {
            '@type': 'SoftwareSourceCode',
            name: 'RIFT - Remote Intrusion Framework',
            author: {
              '@id': 'https://djphantom.tech/#person',
            },
            codeRepository: 'https://github.com/dhiraj-rajput/rift-agent',
            programmingLanguage: ['Go', 'Python'],
            keywords: ['Django REST', 'Celery', 'Redis'],
            description:
              'Security operations and intrusion simulation platform built with Go agents, Django REST, Celery, and Redis queues.',
          },
        },
        {
          '@type': 'ListItem',
          position: 6,
          item: {
            '@type': 'TechArticle',
            name: 'VACARS - Voice-Assisted Context-Aware Response System / Real-Time Blind Navigation',
            author: {
              '@id': 'https://djphantom.tech/#person',
            },
            url: 'https://doi.org/10.7759/s44389-026-00265-x',
            keywords: ['Raspberry Pi', 'OpenCV', 'LLMs', 'IoT', 'Python'],
            description:
              'Integrated object detection, audio processing, and Generative AI on Raspberry Pi for blind navigation: 0.6s wake-word latency, 93% speech accuracy, and 88% obstacle detection. Published in Cureus Journal of Computer Science (Springer Nature, 2026).',
          },
        },
      ],
    },
  ],
};

function App() {
  useOffscreenPause();
  useAutoPerformanceTier();
  useAssetShield();

  return (
    <>
      <Head>
        <title>Dhiraj Rajput | Cybersecurity &amp; Full-Stack Engineer Portfolio</title>
        <meta
          name="description"
          content="Dhiraj Rajput - Cybersecurity & Full-Stack Engineer in Pune. Springer Nature researcher building Go, Python, Kafka/Spark pipelines & React applications."
        />
        <link rel="canonical" href="https://djphantom.tech/" />
        <meta property="og:type" content="profile" />
        <meta property="og:title" content="Dhiraj Rajput | Cybersecurity & Full-Stack Engineer" />
        <meta
          property="og:description"
          content="Building distributed systems, real-time Kafka/Spark pipelines, and AI security tooling. Published researcher in Springer Nature. MIT-WPU Pune."
        />
        <meta property="og:url" content="https://djphantom.tech/" />
        <meta name="twitter:title" content="Dhiraj Rajput | Cybersecurity & Full-Stack Engineer" />
        <meta
          name="twitter:description"
          content="Building distributed systems, real-time Kafka/Spark pipelines, and AI security tooling. Published researcher in Springer Nature."
        />
        <script type="application/ld+json">{JSON.stringify(HOME_JSON_LD)}</script>
      </Head>
      <a href="#main" className={styles.skipLink}>
        Skip to content
      </a>
      <LoadingScreen />
      <div className={styles.page} data-page>
        <div className={styles.backgroundGrid} aria-hidden="true" />
        <Navbar />
        <main id="main" tabIndex={-1}>
          <Hero />
          <TechStack />

          {/* Meteor shower zone: covers from About through Contact */}
          <div className={styles.meteorZone} data-pause-offscreen>
            <MeteorShower count={18} />

            <div className={styles.sections}>
              <AboutSection />
              <ExperienceSection />
              <TechExpertiseSection />
              <ProjectsSection />
              <ResearchSection />
              <LeadershipSection />
              <BeyondSection />
              <ArtSection />
              <ContactSection />
            </div>
          </div>
        </main>

        <Footer />
        <ScrollToTop />
      </div>
    </>
  );
}

export default App;
