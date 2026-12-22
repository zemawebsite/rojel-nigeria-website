import React, { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import MarqueeRibbon from './components/MarqueeRibbon';
import VisionMissionStorySection from './components/VisionMissionStorySection';
import FlagshipTiltCards from './components/FlagshipTiltCards';
import ImpactMetricsBand from './components/ImpactMetricsBand';
import PinnedProjectReel from './components/PinnedProjectReel';
import CompetencesSection from './components/CompetencesSection';
import LeadershipAndRoadmap from './components/LeadershipAndRoadmap';
import RegionalOffices from './components/RegionalOffices';
import FaqAndPitch from './components/FaqAndPitch';
import FooterBookend from './components/FooterBookend';
import AdminDashboard from './components/AdminDashboard';
import ProjectsGalleryPage from './components/ProjectsGalleryPage';
import ConsultationModal from './components/ConsultationModal';
import SiteTour from './components/SiteTour';
import { useSiteContent } from './context/SiteContentContext';

gsap.registerPlugin(ScrollTrigger);

const PUBLIC_TOUR_STEPS = [
  {
    id: 'welcome',
    selector: '[data-tour="hero-brand"]',
    title: 'Welcome to Rojel Nigeria',
    description: 'Drag and spin our 3D emblem right beside the ROJEL mark.',
  },
  {
    id: 'services',
    selector: '#flagship',
    title: 'Engineering Divisions',
    description: 'Explore our Civil Works, Oil & Gas EPC, and Marine & Steel divisions.',
  },
  {
    id: 'projects',
    selector: '#reel',
    title: 'Completed Projects',
    description: 'Browse real site photos—tap any card to zoom Full Screen or view all 41 projects.',
  },
  {
    id: 'competences',
    selector: '#competences',
    title: '17 Core Competences',
    description: 'Filter our 17 certified engineering services and tap any item to book a consultation.',
  },
  {
    id: 'offices',
    selector: '#offices',
    title: 'Regional Offices',
    description: 'Find our Enugu Head Office, Port Harcourt, and Abuja hubs with one-tap maps.',
  },
];

function LandingPage({ onOpenAdmin, onOpenGallery, onOpenConsultation }) {
  const { content } = useSiteContent();
  const lenisRef = useRef(null);
  const [briefState, setBriefState] = useState({
    name: '',
    org: '',
    contact: '',
    discipline: content.competences[content.competences.length - 1]?.text || 'EPC Contract Services',
    terrain: 'Onshore',
    hub: 'Enugu (HQ)',
    notes: '',
  });

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      lerp: 0.1,
      smoothWheel: true,
    });
    lenisRef.current = lenis;
    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const heads = gsap.utils.toArray('.flex-head');
    const triggers = heads.map((el) => {
      const obj = { w: 260 };
      return gsap.to(obj, {
        w: 800,
        ease: 'none',
        onUpdate: () => {
          el.style.fontVariationSettings = `"wght" ${Math.round(obj.w)}`;
        },
        scrollTrigger: {
          trigger: el,
          start: 'top 92%',
          end: 'top 42%',
          scrub: true,
        },
      });
    });

    return () => {
      triggers.forEach((t) => t.kill());
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const scrollToSection = useCallback((selector) => {
    const el = document.querySelector(selector);
    if (!el) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, { offset: -90 });
    } else {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  const handleSelectDiscipline = useCallback(
    (discipline, terrain) => {
      const reason = [discipline, terrain ? `(${terrain})` : ''].filter(Boolean).join(' ');
      onOpenConsultation?.(reason ? `Consultation regarding: ${reason}` : '');
    },
    [onOpenConsultation]
  );

  return (
    <>
      <Navbar onNavigate={scrollToSection} onOpenConsultation={onOpenConsultation} />
      <main>
        <HeroSection onNavigate={scrollToSection} onOpenConsultation={onOpenConsultation} />
        <MarqueeRibbon items={content.marqueeDark} variant="dark" />
        <VisionMissionStorySection />
        <FlagshipTiltCards onSelectDiscipline={handleSelectDiscipline} />
        <ImpactMetricsBand />
        <PinnedProjectReel
          onOpenGallery={onOpenGallery}
          onScopeProject={(title, terrain) =>
            handleSelectDiscipline(title || 'EPC Contract Services', terrain)
          }
        />
        <CompetencesSection onSelectCompetence={(comp) => handleSelectDiscipline(comp)} />
        <MarqueeRibbon items={content.marqueeGold} variant="gold" />
        <LeadershipAndRoadmap />
        <RegionalOffices />
        <FaqAndPitch onNavigate={scrollToSection} onOpenConsultation={onOpenConsultation} />
      </main>
      <FooterBookend
        onNavigate={scrollToSection}
        onOpenAdmin={onOpenAdmin}
        onOpenConsultation={onOpenConsultation}
      />
      <SiteTour
        steps={PUBLIC_TOUR_STEPS}
        storageKey="rojel_public_tour_seen_v1"
        tourLabel="Site Tour"
        onScrollToTarget={scrollToSection}
        onScrollToTop={() => scrollToSection('#top')}
      />
    </>
  );
}

const BASE_PREFIX = (import.meta.env.BASE_URL || '/').replace(/\/$/, '');

function resolveRoute() {
  // When launched as an installed Admin App (standalone PWA), ALWAYS stay on the Admin Dashboard!
  if (
    window.matchMedia?.('(display-mode: standalone)').matches ||
    window.navigator?.standalone === true
  ) {
    return 'admin';
  }
  const path = window.location.pathname;
  const hash = window.location.hash;
  if (
    path === '/admin' ||
    path.endsWith('/admin') ||
    path.endsWith('/admin/') ||
    hash.startsWith('#/admin')
  ) {
    return 'admin';
  }
  if (
    path === '/projects' ||
    path.endsWith('/projects') ||
    path.endsWith('/projects/') ||
    hash.startsWith('#/projects')
  ) {
    return 'projects';
  }
  return 'home';
}

export default function App() {
  const [route, setRoute] = useState(resolveRoute);
  const [consultOpen, setConsultOpen] = useState(false);
  const [consultReason, setConsultReason] = useState('');

  useEffect(() => {
    const onPop = () => {
      setRoute(resolveRoute());
    };
    window.addEventListener('popstate', onPop);
    window.addEventListener('hashchange', onPop);
    return () => {
      window.removeEventListener('popstate', onPop);
      window.removeEventListener('hashchange', onPop);
    };
  }, []);

  const goTo = (target) => {
    const nextPath =
      target === 'admin'
        ? `${BASE_PREFIX}/admin`
        : target === 'projects'
          ? `${BASE_PREFIX}/projects`
          : `${BASE_PREFIX}/`;
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    setRoute(target);
    window.scrollTo(0, 0);
  };

  const openConsultation = useCallback((reason = '') => {
    setConsultReason(typeof reason === 'string' ? reason : '');
    setConsultOpen(true);
  }, []);

  if (route === 'admin') {
    return <AdminDashboard onExitAdmin={() => goTo('home')} />;
  }

  return (
    <>
      {route === 'projects' ? (
        <ProjectsGalleryPage
          onBackHome={() => goTo('home')}
          onOpenConsultation={openConsultation}
        />
      ) : (
        <LandingPage
          onOpenAdmin={() => goTo('admin')}
          onOpenGallery={() => goTo('projects')}
          onOpenConsultation={openConsultation}
        />
      )}
      <ConsultationModal
        isOpen={consultOpen}
        initialReason={consultReason}
        onClose={() => setConsultOpen(false)}
      />
    </>
  );
}
