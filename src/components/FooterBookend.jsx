import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Lock, Mail, Phone } from 'lucide-react';
import { RojelLogo, SteelBracket } from './RojelArtwork';
import { useSiteContent } from '../context/SiteContentContext';

gsap.registerPlugin(ScrollTrigger);

export default function FooterBookend({ onNavigate, onOpenAdmin }) {
  const { content } = useSiteContent();
  const { company, leadership } = content;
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
              <a href={`tel:${company.primaryPhone}`} className="foot-pill">
                <Phone size={14} /> {company.primaryPhone}
              </a>
              <a href={`mailto:${company.primaryEmail}`} className="foot-pill">
                <Mail size={14} /> {company.primaryEmail}
              </a>
              <a href={`mailto:${company.associateEmail}`} className="foot-pill">
                <Mail size={14} /> {company.associateEmail}
              </a>
              <button
                type="button"
                className="foot-pill"
                style={{ background: '#F5C400', color: '#1E1E1E', borderColor: '#F5C400', cursor: 'pointer' }}
                onClick={onOpenAdmin}
              >
                <Lock size={14} /> Admin Dashboard
              </button>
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
            © {new Date().getFullYear()} {company.fullName.toUpperCase()} ({company.shortName}). ALL RIGHTS RESERVED.
          </div>
          <div style={{ color: '#F5C400' }}>
            {leadership.map((l) => `${l.role.toUpperCase()}: ${l.name.toUpperCase()}`).join(' • ')}
          </div>
        </div>
      </div>
    </footer>
  );
}
