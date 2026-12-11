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
import { useSiteContent } from './context/SiteContentContext';

gsap.registerPlugin(ScrollTrigger);

function LandingPage({ onOpenAdmin }) {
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
      <Navbar onNavigate={scrollToSection} />
      <main>
        <HeroSection onNavigate={scrollToSection} />
        <MarqueeRibbon items={content.marqueeDark} variant="dark" />
        <FlagshipTiltCards onSelectDiscipline={handleSelectDiscipline} />
        <ImpactMetricsBand />
        <PinnedProjectReel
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
    </>
  );
}

const BASE_PREFIX = (import.meta.env.BASE_URL || '/').replace(/\/$/, '');

function isAdminLocation() {
  const path = window.location.pathname;
  const hash = window.location.hash;
  return (
    path === '/admin' ||
    path.endsWith('/admin') ||
    path.endsWith('/admin/') ||
    hash.startsWith('#/admin')
  );
}

export default function App() {
  const [route, setRoute] = useState(() => (isAdminLocation() ? 'admin' : 'home'));

  useEffect(() => {
    const onPop = () => {
      setRoute(isAdminLocation() ? 'admin' : 'home');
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
      target === 'admin' ? `${BASE_PREFIX}/admin` : `${BASE_PREFIX}/`;
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    setRoute(target);
    window.scrollTo(0, 0);
  };

  if (route === 'admin') {
    return <AdminDashboard onExitAdmin={() => goTo('home')} />;
  }

  return <LandingPage onOpenAdmin={() => goTo('admin')} />;
}
