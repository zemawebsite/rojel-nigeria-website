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
import { ALL_17_COMPETENCES } from './data/rojelData';

gsap.registerPlugin(ScrollTrigger);

const MARQUEE_DARK = [
  'Civil Works & Design',
  'Road & Bridge Construction',
  'Swamp Oil Drilling Pads',
  'Shoreline Protection & Dredging',
  'Structural Steel Fabrication',
  'Turnkey EPC Contracts',
];

const MARQUEE_GOLD = [
  'Rojel Nigeria Limited',
  'Engineers • Manufacturers • Merchants',
  'Major Construction Works & Engineering',
  'Enugu • Port Harcourt • Abuja',
  'Built to Endure',
];

export default function App() {
  const lenisRef = useRef(null);
  const [briefState, setBriefState] = useState({
    name: '',
    org: '',
    contact: '',
    discipline: ALL_17_COMPETENCES[16].text, // EPC Contract Services default
    terrain: 'Onshore',
    hub: 'Enugu (HQ)',
    notes: '',
  });

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    // 1. Lenis Smooth Scroll synced to GSAP ticker (exact DevFest choreography!)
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

    // 2. Scroll-Scrubbed Variable Font Weight on every .flex-head (wght: 240 -> 800!)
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
        <MarqueeRibbon items={MARQUEE_DARK} variant="dark" />
        <FlagshipTiltCards onSelectDiscipline={handleSelectDiscipline} />
        <ImpactMetricsBand />
        <PinnedProjectReel
          onScopeProject={(title, terrain) =>
            handleSelectDiscipline(ALL_17_COMPETENCES[16].text, terrain.includes('Swamp') ? 'Swamp / Delta' : terrain.includes('Offshore') ? 'Offshore / Marine' : 'Onshore')
          }
        />
        <CompetencesSection
          onSelectCompetence={(comp) => handleSelectDiscipline(comp)}
        />
        <MarqueeRibbon items={MARQUEE_GOLD} variant="gold" />
        <LeadershipAndRoadmap />
        <ProjectBriefBuilder briefState={briefState} setBriefState={setBriefState} />
        <RegionalOffices />
        <FaqAndPitch onNavigate={scrollToSection} />
      </main>
      <FooterBookend onNavigate={scrollToSection} />
    </>
  );
}
