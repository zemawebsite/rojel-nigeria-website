import React, { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import MarqueeRibbon from './components/MarqueeRibbon';
import FlagshipTiltCards from './components/FlagshipTiltCards';
import ImpactMetricsBand from './components/ImpactMetricsBand';
import PinnedProjectReel from './components/PinnedProjectReel';
import CompetencesSection from './components/CompetencesSection';
import LeadershipAndRoadmap from './components/LeadershipAndRoadmap';
import ProjectBriefBuilder from './components/ProjectBriefBuilder';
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
    title: 'Welcome to Rojel Nigeria Limited',
    description:
      'Explore our Major Construction Works & Engineering capabilities. You can even drag and spin the interactive Rojel 3D cube right beside our emblem.',
  },
  {
    id: 'services',
    selector: '#services',
    title: 'Flagship Engineering Divisions',
    description:
      'Hover over any 3D tilt card to inspect our Civil Works & Bridges, Oil & Gas EPC, and Marine & Structural Steel divisions.',
  },
  {
    id: 'projects',
    selector: '#reel',
    title: 'Completed Projects Showcase',
    description:
      'Scroll horizontally through our real completed roads, university halls, and equipment yard. Click any project card to read full specs or expand photos to Full Screen.',
  },
  {
    id: 'competences',
    selector: '#competences',
    title: '17 Certified Core Competences',
    description:
      'Filter all 17 engineering disciplines by category—Civil, Oil & Gas, Marine, Steel, or Environmental—and click any item to request a quote.',
  },
  {
    id: 'offices',
    selector: '#offices',
    title: 'Head Office & Regional Hubs',
    description:
      'Connect directly with our Enugu Headquarters, Port Harcourt, and Abuja operational offices with one-tap call and map directions.',
  },
  {
    id: 'brief',
    selector: '#brief',
    title: 'Start a Project Brief',
    description:
      'Ready to mobilize? Fill out your scope and terrain here—your brief is delivered straight to the Rojel engineering team.',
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
      setBriefState((prev) => ({
        ...prev,
        discipline: discipline || prev.discipline,
        terrain: terrain || prev.terrain,
      }));
      scrollToSection('#brief');
    },
    [scrollToSection]
  );

  return (
    <>
      <Navbar onNavigate={scrollToSection} onOpenConsultation={onOpenConsultation} />
      <main>
        <HeroSection onNavigate={scrollToSection} />
        <MarqueeRibbon items={content.marqueeDark} variant="dark" />
        <FlagshipTiltCards onSelectDiscipline={handleSelectDiscipline} />
        <ImpactMetricsBand />
        <PinnedProjectReel
          onOpenGallery={onOpenGallery}
          onScopeProject={(title, terrain) =>
            handleSelectDiscipline(
              content.competences[content.competences.length - 1]?.text || 'EPC Contract Services',
              terrain.includes('Swamp')
                ? 'Swamp / Delta'
                : terrain.includes('Offshore')
                  ? 'Offshore / Marine'
                  : 'Onshore'
            )
          }
        />
        <CompetencesSection onSelectCompetence={(comp) => handleSelectDiscipline(comp)} />
        <MarqueeRibbon items={content.marqueeGold} variant="gold" />
        <LeadershipAndRoadmap />
        <ProjectBriefBuilder briefState={briefState} setBriefState={setBriefState} />
        <RegionalOffices />
        <FaqAndPitch onNavigate={scrollToSection} />
      </main>
      <FooterBookend onNavigate={scrollToSection} onOpenAdmin={onOpenAdmin} />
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
