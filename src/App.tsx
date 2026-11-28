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
      <a href="#main" className={styles.skipLink}>
        Skip to content
      </a>
      <LoadingScreen />
      <div className={styles.page} data-page>
        <div className={styles.backgroundGrid} aria-hidden="true" />
        <Navbar />
        <Hero />
        <TechStack />

        {/* Meteor shower zone: covers from About through Contact */}
        <div className={styles.meteorZone} data-pause-offscreen>
          <MeteorShower count={18} />

          <main id="main" tabIndex={-1} className={styles.sections}>
            <AboutSection />
            <ExperienceSection />
            <TechExpertiseSection />
            <ProjectsSection />
            <ResearchSection />
            <LeadershipSection />
            <BeyondSection />
            <ArtSection />
            <ContactSection />
          </main>
        </div>

        <Footer />
        <ScrollToTop />
      </div>
    </>
  );
}

export default App;
