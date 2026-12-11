import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, Compass } from 'lucide-react';
import { InteractiveRojelCube, SteelBracket } from './RojelArtwork';
import { COMPANY } from '../data/rojelData';

gsap.registerPlugin(ScrollTrigger);

const INITIAL_STICKERS = [
  { id: 's1', text: '#17-COMPETENCES', bg: '#F5C400', fg: '#1E1E1E', x: 83, y: 16, rot: 5 },
  { id: 's2', text: 'EPC TURNKEY', bg: '#1E1E1E', fg: '#F5C400', x: 84, y: 78, rot: -5 },
  { id: 's3', text: 'ONSHORE • SWAMP', bg: '#FFFFFF', fg: '#1E1E1E', x: 3, y: 78, rot: 4 },
  { id: 's4', text: 'STRUCTURAL STEEL', bg: '#FFE7A5', fg: '#1E1E1E', x: 75, y: 88, rot: -3 },
  { id: 's5', text: 'OFFSHORE MARINE', bg: '#EEF0F4', fg: '#1E1E1E', x: 2, y: 60, rot: -6 },
];

export default function HeroSection({ onNavigate }) {
  const heroRef = useRef(null);
  const stickersRef = useRef([]);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = gsap.context(() => {
      if (prefersReduced) return;

      // 1. DevFest-exact Hero Opening Timeline
      const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });

      tl.fromTo(
        '#braceL',
        { x: '26vw', rotate: 8, opacity: 0 },
        { x: 0, rotate: 0, opacity: 1, duration: 1.35 },
        0
      )
        .fromTo(
          '#braceR',
          { x: '-26vw', rotate: -8, opacity: 0 },
          { x: 0, rotate: 0, opacity: 1, duration: 1.35 },
          0
        )
        .fromTo(
          '.hero-wordmark .char',
          { yPercent: 112 },
          { yPercent: 0, duration: 1.0, stagger: 0.055 },
          0.12
        )
        .fromTo(
          '.hero-wordmark',
          { '--wm-wght': 200 },
          {
            '--wm-wght': 800,
            duration: 1.4,
            ease: 'power3.inOut',
            onUpdate() {
              const el = document.querySelector('.hero-wordmark');
              if (el) {
                const v = Math.round(gsap.getProperty(el, '--wm-wght'));
                el.style.fontVariationSettings = `"wght" ${v}`;
              }
            },
          },
          0.12
        )
        .fromTo(
          '.id-pill, .status-pill',
          { scale: 0.72, opacity: 0, y: 18 },
          { scale: 1, opacity: 1, y: 0, duration: 0.75, stagger: 0.08, ease: 'back.out(2.1)' },
          0.42
        )
        .fromTo(
          '.hero-lede, .hero-ctas',
          { y: 24, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.7, stagger: 0.1 },
          0.56
        )
        .fromTo(
          '.hero-sticker',
          { y: -260, opacity: 0 },
          { y: 0, opacity: 1, duration: 1.15, stagger: 0.08, ease: 'bounce.out' },
          0.48
        );

      // 2. Hero Scroll-Out Parallax Scrub (explicit fromTo x:0 + immediateRender:false prevents mid-intro capture!)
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
          y: 90,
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

    // 3. Draggable Throw-Physics Engineering Stickers (Vanilla rAF physics!)
    if (prefersReduced) return () => ctx.revert();

    const heroEl = heroRef.current;
    const states = INITIAL_STICKERS.map((st, idx) => ({
      el: stickersRef.current[idx],
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      rot: st.rot,
      vr: 0,
      dragging: false,
      lastPx: 0,
      lastPy: 0,
    }));

    const cleanups = [];
    states.forEach((s) => {
      if (!s.el) return;
      const onDown = (e) => {
        s.dragging = true;
        s.lastPx = e.clientX;
        s.lastPy = e.clientY;
        s.vx = 0;
        s.vy = 0;
        s.el.setPointerCapture(e.pointerId);
        s.el.style.zIndex = '20';
      };
      const onMove = (e) => {
        if (!s.dragging) return;
        const dx = e.clientX - s.lastPx;
        const dy = e.clientY - s.lastPy;
        s.lastPx = e.clientX;
        s.lastPy = e.clientY;
        s.x += dx;
        s.y += dy;
        s.vx = dx;
        s.vy = dy;
        s.vr = dx * 0.55;
      };
      const onUp = () => {
        if (!s.dragging) return;
        s.dragging = false;
        s.el.style.zIndex = '';
      };
      s.el.addEventListener('pointerdown', onDown);
      s.el.addEventListener('pointermove', onMove);
      s.el.addEventListener('pointerup', onUp);
      s.el.addEventListener('pointercancel', onUp);
      cleanups.push(() => {
        s.el.removeEventListener('pointerdown', onDown);
        s.el.removeEventListener('pointermove', onMove);
        s.el.removeEventListener('pointerup', onUp);
        s.el.removeEventListener('pointercancel', onUp);
      });
    });

    let rafId;
    const loop = () => {
      const bounds = heroEl?.getBoundingClientRect();
      for (const s of states) {
        if (!s.el) continue;
        if (!s.dragging) {
          s.x += s.vx;
          s.y += s.vy;
          s.rot += s.vr;
          s.vx *= 0.94;
          s.vy *= 0.94;
          s.vr *= 0.92;

          if (bounds) {
            const rect = s.el.getBoundingClientRect();
            if (rect.left < bounds.left + 8 && s.vx < 0) s.vx *= -0.7;
            if (rect.right > bounds.right - 8 && s.vx > 0) s.vx *= -0.7;
            if (rect.top < bounds.top + 84 && s.vy < 0) s.vy *= -0.7;
            if (rect.bottom > bounds.bottom - 8 && s.vy > 0) s.vy *= -0.7;
          }
        }
        const scale = s.dragging ? 1.12 : 1;
        s.el.style.transform = `translate3d(${s.x}px, ${s.y}px, 0) rotate(${s.rot}deg) scale(${scale})`;
      }
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      cleanups.forEach((fn) => fn());
      ctx.revert();
    };
  }, []);

  const word = 'ROJEL';

  return (
    <section id="top" ref={heroRef} className="hero">
      <div className="hero-blob hero-blob-1" aria-hidden="true" />
      <div className="hero-blob hero-blob-2" aria-hidden="true" />

      {/* Interactive True CSS 3D Sculptural 6-Face Rojel Emblem Cube */}
      <InteractiveRojelCube />

      {/* Draggable Throw-Physics Engineering Badges (desktop) */}
      <div className="sticker-layer" aria-hidden="true">
        {INITIAL_STICKERS.map((st, idx) => (
          <div
            key={st.id}
            ref={(el) => {
              stickersRef.current[idx] = el;
            }}
            className="hero-sticker"
            style={{
              left: `${st.x}%`,
              top: `${st.y}%`,
              background: st.bg,
              color: st.fg,
            }}
          >
            {st.text}
          </div>
        ))}
      </div>

      <div className="hero-hint">psst — spin the 3D cube &amp; drag the badges</div>

      <div className="hero-stage">
        <SteelBracket id="braceL" side="left" className="hero-bracket" />

        <div className="hero-core">
          <h1 className="hero-wordmark" aria-label="Rojel Nigeria Limited">
            {word.split('').map((ch, i) => (
              <span key={i} className="char">
                {ch}
              </span>
            ))}
          </h1>

          <div className="hero-pills">
            <span className="id-pill">NIGERIA LIMITED</span>
            <span className="id-pill is-gold">MAJOR CONSTRUCTION &amp; ENGINEERING</span>
          </div>

          <p className="lede hero-lede">
            <strong>{COMPANY.tagline}</strong> — Delivering high-impact road &amp; bridge construction,
            swamp oil drilling pads, marine jetties, shoreline dredging, structural steel fabrication,
            and turnkey EPC contracts across Nigeria.
          </p>

          <div className="status-pills">
            <span className="status-pill">
              <span className="status-dot" />
              Enugu (HQ) • Port Harcourt • Abuja
            </span>
            <span className="status-pill">
              <span className="status-dot is-gold" />
              Onshore • Swamp • Offshore Operations
            </span>
          </div>

          <div className="hero-ctas">
            <a
              href="#brief"
              onClick={(e) => {
                e.preventDefault();
                onNavigate?.('#brief');
              }}
              className="btn btn-gold"
            >
              Start a Project Brief <ArrowRight size={16} strokeWidth={2.8} />
            </a>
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
