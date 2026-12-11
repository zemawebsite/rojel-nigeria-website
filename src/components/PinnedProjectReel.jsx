import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, Maximize2, X } from 'lucide-react';
import { EngineeringCadSvg } from './RojelArtwork';
import { useSiteContent } from '../context/SiteContentContext';

gsap.registerPlugin(ScrollTrigger);

const CHAPTER_HEADERS = [
  { type: 'chapter', tag: 'CHAPTER 01', title: 'Roads & Civil Works', subtitle: 'Dual-carriageways & landmark gateways' },
  { type: 'chapter', tag: 'CHAPTER 02', title: 'Institutional Builds', subtitle: 'University halls, labs & complexes' },
  { type: 'chapter', tag: 'CHAPTER 03', title: 'Facilities & Fleet', subtitle: 'Industrial stores & heavy equipment' },
];

export default function PinnedProjectReel({ onScopeProject }) {
  const { content } = useSiteContent();
  const wrapRef = useRef(null);
  const trackRef = useRef(null);
  const dialogRef = useRef(null);
  const [activeProject, setActiveProject] = useState(null);

  // Interleave chapter markers cleanly with dynamic CMS projects
  const reelItems = [];
  content.projects.forEach((proj, idx) => {
    if (idx === 0) reelItems.push(CHAPTER_HEADERS[0]);
    if (idx === 2) reelItems.push(CHAPTER_HEADERS[1]);
    if (idx === 6) reelItems.push(CHAPTER_HEADERS[2]);
    reelItems.push({ ...proj, type: 'card' });
  });

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const mm = gsap.matchMedia();
    mm.add('(min-width: 981px)', () => {
      const track = trackRef.current;
      const wrap = wrapRef.current;
      if (!track || !wrap) return;

      const getDist = () => Math.max(0, track.scrollWidth - window.innerWidth + 48);

      gsap.to(track, {
        x: () => -getDist(),
        ease: 'none',
        scrollTrigger: {
          trigger: wrap,
          start: 'top top',
          end: () => `+=${getDist()}`,
          pin: true,
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });
    });

    return () => mm.revert();
  }, []);

  const openModal = (item) => {
    setActiveProject(item);
    setTimeout(() => dialogRef.current?.showModal(), 0);
  };

  const closeModal = () => {
    dialogRef.current?.close();
    setActiveProject(null);
  };

  return (
    <section id="reel" ref={wrapRef} className="section bg-cream reel-section">
      <div className="container">
        <div className="reel-head">
          <div>
            <span className="mono-tag" style={{ marginBottom: 10 }}>
              <span className="dot" /> COMPLETED PROJECTS SHOWCASE
            </span>
            <h2 className="flex-head">Built for high-stakes sites.</h2>
          </div>
          <p className="lede">
            Scroll through Rojel Nigeria Limited’s completed roads, institutional buildings, and
            heavy equipment facilities. Click any card to view the full uncropped photo &amp; specs.
          </p>
        </div>
      </div>

      <div className="reel-viewport">
        <div ref={trackRef} className="reel-track">
          {reelItems.map((item, idx) =>
            item.type === 'chapter' ? (
              <div key={`ch-${idx}`} className="reel-chapter">
                <span className="mono-tag is-dark">{item.tag}</span>
                <div>
                  <h3
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: 34,
                      fontWeight: 800,
                      lineHeight: 1.05,
                      margin: '0 0 10px',
                      color: '#F5C400',
                    }}
                  >
                    {item.title}
                  </h3>
                  <p style={{ margin: 0, color: 'rgba(255,255,255,0.78)', fontSize: 15 }}>
                    {item.subtitle}
                  </p>
                </div>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: '#FFE7A5' }}>
                  SCROLL HORIZONTALLY →
                </span>
              </div>
            ) : (
              <article
                key={item.id}
                className="reel-frame"
                style={{
                  background: item.frameColor,
                  transform: `rotate(${item.tilt}deg)`,
                }}
                onClick={() => openModal(item)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openModal(item);
                  }
                }}
              >
                <div className="reel-frame-inner">
                  <div className="reel-photo-box">
                    {item.imageUrl ? (
                      <img src={item.imageUrl} alt={item.title} loading="lazy" />
                    ) : (
                      <EngineeringCadSvg type={item.cadType} />
                    )}
                  </div>
                  <div style={{ padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 6, flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, fontWeight: 700 }}>
                        {item.tag}
                      </span>
                      <Maximize2 size={14} strokeWidth={2.5} />
                    </div>
                    <h4
                      style={{
                        fontFamily: 'var(--font-display)',
                        fontSize: 18.5,
                        fontWeight: 800,
                        lineHeight: 1.18,
                        margin: 0,
                      }}
                    >
                      {item.title}
                    </h4>
                    <p style={{ margin: 0, fontSize: 13, color: 'var(--muted)', lineHeight: 1.45 }}>
                      {item.specs}
                    </p>
                  </div>
                </div>
              </article>
            )
          )}
        </div>
      </div>

      <dialog
        ref={dialogRef}
        className="neo-lightbox"
        onClick={(e) => {
          if (e.target === dialogRef.current) closeModal();
        }}
      >
        {activeProject && (
          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '16px 22px',
                background: '#1E1E1E',
                color: '#FFFFFF',
                borderBottom: '3px solid #1E1E1E',
              }}
            >
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 700, color: '#F5C400' }}>
                {activeProject.tag} • {activeProject.terrain}
              </span>
              <button
                type="button"
                className="btn btn-gold btn-sm"
                onClick={closeModal}
                aria-label="Close modal"
              >
                <X size={15} /> Close
              </button>
            </div>
            <div style={{ height: 380, maxHeight: '52vh', background: '#141417', borderBottom: '3px solid #1E1E1E', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {activeProject.imageUrl ? (
                <img src={activeProject.imageUrl} alt={activeProject.title} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
              ) : (
                <EngineeringCadSvg type={activeProject.cadType} />
              )}
            </div>
            <div style={{ padding: 26, display: 'flex', flexDirection: 'column', gap: 14 }}>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 800, margin: 0 }}>
                {activeProject.title}
              </h3>
              <p style={{ margin: 0, fontSize: 15.5, color: 'var(--muted)', lineHeight: 1.6 }}>
                {activeProject.specs}
              </p>
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 6 }}>
                <button
                  type="button"
                  className="btn btn-gold"
                  onClick={() => {
                    const p = activeProject;
                    closeModal();
                    onScopeProject?.(p.title, p.terrain);
                  }}
                >
                  Request Quote for Similar Scope <ArrowRight size={15} />
                </button>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
