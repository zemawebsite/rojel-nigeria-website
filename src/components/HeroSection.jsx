import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, Compass } from 'lucide-react';
import { InteractiveRojelCube, SteelBracket } from './RojelArtwork';
import { useSiteContent } from '../context/SiteContentContext';

gsap.registerPlugin(ScrollTrigger);

const MOBILE_ENGINEERING_BADGES = [
  { id: 'b0', text: 'EST. 1992', bg: '#F5C400', fg: '#1E1E1E' },
  { id: 'b1', text: 'ROENG • ROM • ROS', bg: '#1E1E1E', fg: '#F5C400' },
  { id: 'b2', text: '#17-COMPETENCES', bg: '#FFE7A5', fg: '#1E1E1E' },
  { id: 'b3', text: 'STRUCTURAL STEEL', bg: '#EEF0F4', fg: '#1E1E1E' },
  { id: 'b4', text: 'ONSHORE • SWAMP', bg: '#FFFFFF', fg: '#1E1E1E' },
];

export default function HeroSection({ onNavigate, onOpenConsultation }) {
  const { content } = useSiteContent();
  const { company } = content;
  const heroRef = useRef(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = gsap.context(() => {
      if (prefersReduced) return;

      // 1. Clean Hero Opening Timeline
      const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });

      tl.fromTo(
        '#braceL',
        { x: '22vw', rotate: 6, opacity: 0 },
        { x: 0, rotate: 0, opacity: 1, duration: 1.25 },
        0
      )
        .fromTo(
          '#braceR',
          { x: '-22vw', rotate: -6, opacity: 0 },
          { x: 0, rotate: 0, opacity: 1, duration: 1.25 },
          0
        )
        .fromTo(
          '.cube-dock',
          { scale: 0.72, opacity: 0, y: -18 },
          { scale: 1, opacity: 1, y: 0, duration: 0.85, ease: 'back.out(1.8)' },
          0.08
        )
        .fromTo(
          '.hero-wordmark .char',
          { yPercent: 112 },
          { yPercent: 0, duration: 0.95, stagger: 0.055 },
          0.14
        )
        .fromTo(
          '.hero-wordmark',
          { '--wm-wght': 200 },
          {
            '--wm-wght': 800,
            duration: 1.35,
            ease: 'power3.inOut',
            onUpdate() {
              const el = document.querySelector('.hero-wordmark');
              if (el) {
                const v = Math.round(gsap.getProperty(el, '--wm-wght'));
                el.style.fontVariationSettings = `"wght" ${v}`;
              }
            },
          },
          0.14
        )
        .fromTo(
          '.id-pill, .status-pill',
          { scale: 0.82, opacity: 0, y: 14 },
          { scale: 1, opacity: 1, y: 0, duration: 0.7, stagger: 0.07, ease: 'back.out(1.8)' },
          0.38
        )
        .fromTo(
          '.hero-lede, .hero-ctas',
          { y: 20, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.65, stagger: 0.09 },
          0.5
        );

      // 2. Hero Scroll-Out Parallax Scrub
      gsap.fromTo(
        '#braceL',
        { x: 0, rotate: 0 },
        {
          x: '-10vw',
          rotate: -8,
          immediateRender: false,
          scrollTrigger: {
            trigger: heroRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        }
      );
      gsap.fromTo(
        '#braceR',
        { x: 0, rotate: 0 },
        {
          x: '10vw',
          rotate: 8,
          immediateRender: false,
          scrollTrigger: {
            trigger: heroRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        }
      );
      gsap.fromTo(
        '.hero-core',
        { y: 0, opacity: 1 },
        {
          y: 80,
          opacity: 0.18,
          immediateRender: false,
          scrollTrigger: {
            trigger: heroRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        }
      );
    }, heroRef);

    return () => ctx.revert();
  }, []);

  const word = company.heroWordmark || 'ROJEL';

  return (
    <section id="top" ref={heroRef} className="hero">
      <div className="hero-blob hero-blob-1" aria-hidden="true" />
      <div className="hero-blob hero-blob-2" aria-hidden="true" />

      <div className="hero-stage">
        <SteelBracket id="braceL" side="left" className="hero-bracket" />

        <div className="hero-core">
          <div className="hero-brand-row" data-tour="hero-brand">
            <h1 className="hero-wordmark" aria-label="Rojel Nigeria Limited">
              {word.split('').map((ch, i) => (
                <span key={i} className="char">
                  {ch}
                </span>
              ))}
            </h1>

            {/* Interactive True CSS 3D Sculptural 6-Face Rojel Emblem Cube */}
            <InteractiveRojelCube />
          </div>

          <div className="hero-pills">
            <span className="id-pill">{company.fullName.toUpperCase()}</span>
            <span className="id-pill is-gold">{company.specialization.toUpperCase()}</span>
          </div>

          <p className="lede hero-lede">
            <strong>{company.tagline}</strong> — {company.heroSubtitle}
          </p>

          <div className="status-pills">
            <span className="status-pill">
              <span className="status-dot is-gold" />
              Indigenous Engineering Since {company.foundedYear || '1992'}
            </span>
            <span className="status-pill">
              <span className="status-dot" />
              Enugu (HQ) • Port Harcourt • Abuja
            </span>
            <span className="status-pill">
              <span className="status-dot is-gold" />
              ROENG • ROM • ROS
            </span>
          </div>

          {/* Mobile-only arranged neo-brutalist engineering badges */}
          <div className="hero-mobile-badges" aria-label="Engineering capabilities">
            {MOBILE_ENGINEERING_BADGES.map((b) => (
              <span
                key={b.id}
                className="hero-mobile-badge"
                style={{
                  background: b.bg,
                  color: b.fg,
                }}
              >
                {b.text}
              </span>
            ))}
          </div>

          <div className="hero-ctas">
            <button
              type="button"
              onClick={() => onOpenConsultation?.()}
              className="btn btn-gold"
            >
              Book Consultation <ArrowRight size={16} strokeWidth={2.8} />
            </button>
            <a
              href="#competences"
              onClick={(e) => {
                e.preventDefault();
                onNavigate?.('#competences');
              }}
              className="btn"
            >
              <Compass size={16} strokeWidth={2.6} /> Explore 17 Competences
            </a>
          </div>
        </div>

        <SteelBracket id="braceR" side="right" className="hero-bracket" />
      </div>
    </section>
  );
}
