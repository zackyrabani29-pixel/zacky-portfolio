import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { LanguageProvider, useLanguage } from './lib/i18n.jsx';
import { usePortfolioData } from './lib/usePortfolioData.js';
import IntroOverlay from './components/IntroOverlay.jsx';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import ProjectModal from './components/ProjectModal.jsx';
import CertLightbox from './components/CertLightbox.jsx';
import CvModal from './components/CvModal.jsx';
import HeroSection from './sections/HeroSection.jsx';
import AboutSection from './sections/AboutSection.jsx';
import SkillsSection from './sections/SkillsSection.jsx';
import AchievementsSection from './sections/AchievementsSection.jsx';
import EducationSection from './sections/EducationSection.jsx';
import ProjectsSection from './sections/ProjectsSection.jsx';
import ExperienceSection from './sections/ExperienceSection.jsx';
import ContactSection from './sections/ContactSection.jsx';

const AdminDashboard = lazy(() => import('./admin/AdminDashboard.jsx'));

function PortfolioApp() {
  const { lang, t } = useLanguage();
  const { projects, contentMap } = usePortfolioData();
  const [route, setRoute] = useState(() =>
    window.location.pathname.startsWith('/admin') ? 'admin' : 'home',
  );
  const [showIntro, setShowIntro] = useState(() => {
    if (window.location.pathname.startsWith('/admin')) return false;
    try {
      return sessionStorage.getItem('zacky-intro-seen') !== '1';
    } catch {
      return true;
    }
  });
  const [selectedProject, setSelectedProject] = useState(null);
  const [selectedCert, setSelectedCert] = useState(null);
  const [cvOpen, setCvOpen] = useState(false);

  useEffect(() => {
    const onPopState = () => {
      setRoute(window.location.pathname.startsWith('/admin') ? 'admin' : 'home');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigateTo = useCallback((target) => {
    const path = target === 'admin' ? '/admin' : '/';
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    setRoute(target);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleIntroDone = useCallback(() => {
    setShowIntro(false);
    try {
      sessionStorage.setItem('zacky-intro-seen', '1');
    } catch {
      // ignore
    }
  }, []);

  if (route === 'admin') {
    return (
      <Suspense
        fallback={
          <div className="admin-shell">
            <div className="admin-login-wrap">
              <div className="admin-login-card" style={{ textAlign: 'center' }}>
                <p style={{ fontWeight: 700 }}>Loading admin dashboard…</p>
              </div>
            </div>
          </div>
        }
      >
        <AdminDashboard onBackHome={() => navigateTo('home')} />
      </Suspense>
    );
  }

  const heroIntroOverride = contentMap['hero.intro']?.[lang] || undefined;
  const aboutOverride = contentMap['about.bio']?.[lang] || undefined;

  return (
    <>
      <a href="#main-content" className="skip-link">
        {t.skipLink}
      </a>

      {showIntro && <IntroOverlay onDone={handleIntroDone} />}

      <Navbar onNavigateAdmin={() => navigateTo('admin')} />

      <main id="main-content">
        <HeroSection onOpenCv={() => setCvOpen(true)} heroIntroOverride={heroIntroOverride} />
        <AboutSection aboutOverride={aboutOverride} />
        <SkillsSection />
        <AchievementsSection onOpenCert={setSelectedCert} />
        <EducationSection />
        <ProjectsSection projects={projects} onOpenProject={setSelectedProject} />
        <ExperienceSection />
        <ContactSection />
      </main>

      <Footer onNavigateAdmin={() => navigateTo('admin')} />

      <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />
      <CertLightbox cert={selectedCert} onClose={() => setSelectedCert(null)} />
      <CvModal open={cvOpen} onClose={() => setCvOpen(false)} />
    </>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <PortfolioApp />
    </LanguageProvider>
  );
}
