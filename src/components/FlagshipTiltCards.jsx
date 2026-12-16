import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';
import { FLAGSHIP_TERRAIN_CARDS } from '../data/rojelData';
import { EngineeringCadSvg } from './RojelArtwork';

gsap.registerPlugin(ScrollTrigger);

export default function FlagshipTiltCards({ onSelectDiscipline }) {
  const secRef = useRef(null);
  const cardRefs = useRef([]);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      // DevFest-exact fanned entrance deal animation (disabling CSS transform during deal)
      const cards = cardRefs.current.filter(Boolean);
      const startRots = [-10, 3, 10];
      cards.forEach((card, i) => {
        gsap.fromTo(
          card,
          { y: 120, rotate: startRots[i], opacity: 0 },
          {
            y: 0,
            rotate: 0,
            opacity: 1,
            duration: 1.0,
            delay: i * 0.1,
            ease: 'expo.out',
            onStart: () => {
              card.style.transition = 'none';
            },
            onComplete: () => {
              card.style.transition = '';
              gsap.set(card, { clearProps: 'transform' });
            },
            scrollTrigger: {
              trigger: secRef.current,
              start: 'top 76%',
              once: true,
            },
          }
        );
      });
    }, secRef);

    return () => ctx.revert();
  }, []);

  const handleMove = (e, idx) => {
    const card = cardRefs.current[idx];
    if (!card) return;
    const r = card.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    const ry = (px - 0.5) * 14;
    const rx = (0.5 - py) * 12;
    card.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg) translateZ(16px)`;
    const sheen = card.querySelector('.tix-sheen');
    if (sheen) {
      sheen.style.background = `radial-gradient(circle at ${px * 100}% ${py * 100}%, rgba(255,255,255,0.42), transparent 58%)`;
    }
  };

  const handleLeave = (idx) => {
    const card = cardRefs.current[idx];
    if (!card) return;
    card.style.transform = '';
  };

  return (
    <section id="flagship" ref={secRef} className="section bg-cream">
      <div className="container">
        <div className="split-head">
          <div>
            <span className="mono-tag" style={{ marginBottom: 16 }}>
              <span className="dot" /> MAJOR CONSTRUCTION WORKS &amp; ENGINEERING
            </span>
            <h2 className="flex-head">
              Three terrains.
              <br />
              One standard.
            </h2>
          </div>
          <p className="lede">
            Whether laying arterial concrete bridges onshore, preparing rigid hard-standing oil
            drilling pads in deltaic swamps, or fabricating offshore structural steel — Rojel
            Nigeria Limited delivers single-source engineering accountability.
          </p>
        </div>

        <div className="tix-grid">
          {FLAGSHIP_TERRAIN_CARDS.map((card, idx) => (
            <article
              key={card.id}
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
              className={`tix-card is-${card.tint}`}
              onMouseMove={(e) => handleMove(e, idx)}
              onMouseLeave={() => handleLeave(idx)}
            >
              <div className="tix-sheen" aria-hidden="true" />

              <div className="tix-winbar">
                <div className="tix-capsules" aria-hidden="true">
                  <span className="tix-cap" style={{ background: '#F5C400' }} />
                  <span className="tix-cap" style={{ background: '#1E1E1E' }} />
                  <span className="tix-cap" style={{ background: '#FFFFFF' }} />
                  <span className="tix-cap" style={{ background: '#F5C400' }} />
                </div>
                <span>ROJEL NIG. LTD</span>
              </div>

              <div className="tix-media">
                <div className="tix-media-inner">
                  {card.imageUrl ? (
                    <img
                      src={card.imageUrl}
                      alt={card.title}
                      loading="lazy"
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        objectPosition: card.imagePosition || 'center center',
                      }}
                    />
                  ) : (
                    <EngineeringCadSvg type={card.cadType} />
                  )}
                </div>
              </div>

              <div className="tix-body">
                <span className="tix-code">{card.code}</span>
                <h3 className="tix-title">{card.title}</h3>
                <p className="tix-sub">{card.subtitle}</p>
              </div>

              <div className="tix-perf" aria-hidden="true" />

              <div className="tix-stub">
                <span className="tix-code">{card.stubLabel}</span>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => onSelectDiscipline?.(card.discipline, card.terrain)}
                >
                  {card.cta} <ArrowUpRight size={14} strokeWidth={2.8} />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
