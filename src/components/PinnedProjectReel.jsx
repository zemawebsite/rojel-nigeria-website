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

export default function PinnedProjectReel({ onScopeProject, onOpenGallery }) {
  const { content } = useSiteContent();
  const wrapRef = useRef(null);
  const trackRef = useRef(null);
  const dialogRef = useRef(null);
  const [activeProject, setActiveProject] = useState(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const reelHeading = content.reelSection?.heading || 'Built for high-stakes sites.';
  const reelSubtitle =
    content.reelSection?.subtitle ||
    'Scroll through Rojel Nigeria Limited’s completed roads, institutional buildings, and heavy equipment facilities. Click any card to view the full uncropped photo & specs.';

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
    setIsFullscreen(false);
    setActiveProject(item);
    setTimeout(() => dialogRef.current?.showModal(), 0);
  };

  const closeModal = () => {
    setIsFullscreen(false);
    dialogRef.current?.close();
    setActiveProject(null);
  };

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const handleCancel = (e) => {
      if (isFullscreen) {
        e.preventDefault();
        setIsFullscreen(false);
      } else {
        setActiveProject(null);
      }
    };
    dialog.addEventListener('cancel', handleCancel);
    return () => dialog.removeEventListener('cancel', handleCancel);
  }, [isFullscreen]);

  return (
    <section id="reel" ref={wrapRef} className="section bg-cream reel-section">
      <div className="container">
        <div className="reel-head">
          <div>
            <span className="mono-tag" style={{ marginBottom: 10 }}>
              <span className="dot" /> COMPLETED PROJECTS SHOWCASE
            </span>
            <h2 className="flex-head">{reelHeading}</h2>
          </div>
          <p className="lede">{reelSubtitle}</p>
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

          {/* End-of-Reel CTA Card: Click to See More Past Projects */}
          <article
            className="reel-more-card"
            onClick={() => onOpenGallery?.()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onOpenGallery?.();
              }
            }}
          >
            <span className="mono-tag is-dark">
              FULL ARCHIVE • {(content.gallery || []).length} PHOTOS
            </span>
            <div>
              <h3
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 30,
                  fontWeight: 800,
                  lineHeight: 1.08,
                  margin: '0 0 12px',
                  color: '#1E1E1E',
                }}
              >
                Explore All Past Projects
              </h3>
              <p style={{ margin: 0, fontSize: 14.5, color: '#1E1E1E', lineHeight: 1.5 }}>
                View every completed road, institutional complex, heavy equipment yard, and field
                execution photo in our full gallery.
              </p>
            </div>
            <span className="btn btn-dark" style={{ alignSelf: 'flex-start' }}>
              Click to See More Past Projects <ArrowRight size={15} strokeWidth={2.8} />
            </span>
          </article>
        </div>
      </div>

      <dialog
        ref={dialogRef}
        className="neo-lightbox"
        data-lenis-prevent
        onClick={(e) => {
          if (e.target === dialogRef.current) closeModal();
        }}
      >
        {activeProject && (
          <>
            <div className="neo-lightbox-head">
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
            <div className="neo-lightbox-scroll" data-lenis-prevent>
              <div
                className={`neo-lightbox-media ${activeProject.imageUrl ? 'is-zoomable' : ''}`}
                onClick={() => {
                  if (activeProject.imageUrl) setIsFullscreen(true);
                }}
              >
                {activeProject.imageUrl ? (
                  <>
                    <img
                      src={activeProject.imageUrl}
                      alt={activeProject.title}
                      style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                    />
                    <button
                      type="button"
                      className="neo-fullscreen-trigger"
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsFullscreen(true);
                      }}
                      aria-label="View image in full screen"
                    >
                      <Maximize2 size={14} strokeWidth={2.6} /> Full Screen
                    </button>
                  </>
                ) : (
                  <EngineeringCadSvg type={activeProject.cadType} />
                )}
              </div>
              <div className="neo-lightbox-body">
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(20px, 2.8vw, 26px)', fontWeight: 800, margin: 0 }}>
                  {activeProject.title}
                </h3>
                <p style={{ margin: 0, fontSize: 15, color: 'var(--muted)', lineHeight: 1.55 }}>
                  {activeProject.specs}
                </p>
              </div>
            </div>
            <div className="neo-lightbox-foot">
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
              {activeProject.imageUrl && (
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => setIsFullscreen(true)}
                >
                  <Maximize2 size={14} /> View Full Screen
                </button>
              )}
            </div>

            {isFullscreen && activeProject.imageUrl && (
              <div
                className="neo-fullscreen-viewer"
                onClick={() => setIsFullscreen(false)}
                role="dialog"
                aria-label={`${activeProject.title} full screen image`}
              >
                <div className="neo-fullscreen-bar" onClick={(e) => e.stopPropagation()}>
                  <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 16, color: '#FFFFFF' }}>
                    {activeProject.title}
                  </span>
                  <button
                    type="button"
                    className="btn btn-gold btn-sm"
                    onClick={() => setIsFullscreen(false)}
                  >
                    <X size={15} /> Exit Full Screen
                  </button>
                </div>
                <div className="neo-fullscreen-stage">
                  <img
                    src={activeProject.imageUrl}
                    alt={activeProject.title}
                    onClick={(e) => e.stopPropagation()}
                  />
                </div>
              </div>
            )}
          </>
        )}
      </dialog>
    </section>
  );
}
