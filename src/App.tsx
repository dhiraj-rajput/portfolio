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
          content="Dhiraj Rajput — Cybersecurity & Full-Stack Engineer in Pune. Springer Nature researcher building Go, Python, Kafka/Spark pipelines & React applications."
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
