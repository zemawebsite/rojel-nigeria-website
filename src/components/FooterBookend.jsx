import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Mail, Phone } from 'lucide-react';
import { COMPANY } from '../data/rojelData';
import { RojelLogo, SteelBracket } from './RojelArtwork';

gsap.registerPlugin(ScrollTrigger);

export default function FooterBookend({ onNavigate }) {
  const footRef = useRef(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '#closeBracket',
        { x: '22vw', rotate: -18, opacity: 0 },
        {
          x: 0,
          rotate: 0,
          opacity: 1,
          duration: 1.3,
          ease: 'expo.out',
          scrollTrigger: {
            trigger: footRef.current,
            start: 'top 78%',
            once: true,
          },
        }
      );
      gsap.fromTo(
        '.foot-display',
        { yPercent: 28, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 1.0,
          ease: 'expo.out',
          scrollTrigger: {
            trigger: footRef.current,
            start: 'top 80%',
            once: true,
          },
        }
      );
    }, footRef);
    return () => ctx.revert();
  }, []);

  return (
    <footer ref={footRef} className="foot">
      <div className="container">
        <div className="foot-grid">
          <div>
            <RojelLogo dark />
            <h2 className="foot-display">
              Let’s build
              <br />
              something
              <br />
              enduring.
            </h2>

            <div className="foot-pills">
              <a
                href="#brief"
                className="foot-pill"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate?.('#brief');
                }}
              >
                Request Proposal
              </a>
              <a
                href="#competences"
                className="foot-pill"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate?.('#competences');
                }}
              >
                17 Competences
              </a>
              <a href={`tel:${COMPANY.primaryPhone}`} className="foot-pill">
                <Phone size={14} /> {COMPANY.primaryPhone}
              </a>
              <a href={`mailto:${COMPANY.primaryEmail}`} className="foot-pill">
                <Mail size={14} /> {COMPANY.primaryEmail}
              </a>
              <a href={`mailto:${COMPANY.associateEmail}`} className="foot-pill">
                <Mail size={14} /> {COMPANY.associateEmail}
              </a>
            </div>
          </div>

          <div className="foot-bracket-wrap">
            <SteelBracket
              id="closeBracket"
              side="right"
              lightStroke
              className="hero-bracket"
            />
          </div>
        </div>

        <div className="foot-bottom">
          <div>
            © {new Date().getFullYear()} {COMPANY.fullName.toUpperCase()} ({COMPANY.shortName}). ALL RIGHTS RESERVED.
          </div>
          <div style={{ color: '#F5C400' }}>
            CHAIRMAN: ENGR. JOEL ONYEMELUKWE • MD: ENGR. NNANYELUGO ONYEMELUKWE
          </div>
        </div>
      </div>
    </footer>
  );
}
