import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Calendar, MapPin, Maximize2, Search, X } from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import { GALLERY_CATEGORIES } from '../data/galleryData';
import { RojelLogo } from './RojelArtwork';

export default function ProjectsGalleryPage({ onBackHome, onOpenConsultation }) {
  const { content } = useSiteContent();
  const galleryItems = content.gallery || [];
  const [activeCategory, setActiveCategory] = useState('all');
  const [query, setQuery] = useState('');
  const [selectedItem, setSelectedItem] = useState(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const dialogRef = useRef(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return galleryItems.filter((item) => {
      const catOk = activeCategory === 'all' || item.category === activeCategory;
      const qOk =
        !q ||
        item.title?.toLowerCase().includes(q) ||
        item.description?.toLowerCase().includes(q) ||
        item.location?.toLowerCase().includes(q) ||
        item.category?.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [galleryItems, activeCategory, query]);

  const openModal = (item) => {
    setIsFullscreen(false);
    setSelectedItem(item);
    setTimeout(() => dialogRef.current?.showModal(), 0);
  };

  const closeModal = () => {
    setIsFullscreen(false);
    dialogRef.current?.close();
    setSelectedItem(null);
  };

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const handleCancel = (e) => {
      if (isFullscreen) {
        e.preventDefault();
        setIsFullscreen(false);
      } else {
        setSelectedItem(null);
      }
    };
    dialog.addEventListener('cancel', handleCancel);
    return () => dialog.removeEventListener('cancel', handleCancel);
  }, [isFullscreen]);

  return (
    <div className="gallery-page">
      {/* Sticky Top Header */}
      <header className="gallery-topbar">
        <div className="container gallery-topbar-inner">
          <button
            type="button"
            onClick={onBackHome}
            style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}
            aria-label="Back to Rojel Nigeria Limited Home"
          >
            <RojelLogo compact />
          </button>

          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-sm" onClick={onBackHome}>
              <ArrowLeft size={14} /> Back to Home
            </button>
            <button
              type="button"
              className="btn btn-gold btn-sm"
              onClick={() => onOpenConsultation?.('Past Projects Gallery Inquiry')}
            >
              <Calendar size={14} /> Book Consultation
            </button>
          </div>
        </div>
      </header>

      {/* Hero Banner */}
      <section className="gallery-hero">
        <div className="container">
          <span className="mono-tag" style={{ marginBottom: 14 }}>
            <span className="dot" /> ROJEL NIGERIA LIMITED • FULL ARCHIVE ({galleryItems.length} PHOTOS)
          </span>
          <h1 className="gallery-title">Past Projects &amp; Field Gallery</h1>
          <p className="lede" style={{ maxWidth: 680 }}>
            Inspect Rojel Nigeria Limited’s completed roads, landmark institutional buildings, heavy
            equipment yards, and field construction milestones across Nigeria. Click any photo to
            read details or expand to full screen.
          </p>

          {/* Filter Pills + Search */}
          <div className="gallery-controls">
            <div className="gallery-pills">
              {GALLERY_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  className={`filter-pill ${activeCategory === cat.id ? 'is-active' : ''}`}
                  onClick={() => setActiveCategory(cat.id)}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="gallery-search-wrap">
              <Search size={16} />
              <input
                type="search"
                className="gallery-search-input"
                placeholder="Search projects, locations..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Search past projects"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Gallery Grid */}
      <section className="gallery-grid-section">
        <div className="container">
          {filtered.length === 0 ? (
            <div className="admin-card" style={{ textAlign: 'center', padding: 40 }}>
              <strong style={{ fontSize: 18 }}>No matching projects found.</strong>
              <p style={{ margin: 0, color: 'var(--muted)' }}>
                Try another category or clear your search filter.
              </p>
            </div>
          ) : (
            <div className="gallery-grid">
              {filtered.map((item) => (
                <article
                  key={item.id}
                  className="gallery-card"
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
                  <div className="gallery-card-photo">
                    <img src={item.imageUrl} alt={item.title} loading="lazy" />
                    <span className="gallery-card-zoom">
                      <Maximize2 size={13} strokeWidth={2.6} />
                    </span>
                  </div>
                  <div className="gallery-card-body">
                    <div className="gallery-card-meta">
                      <span className="mono-tag is-butter" style={{ padding: '2px 8px', fontSize: 10 }}>
                        {item.category}
                      </span>
                      {item.location && (
                        <span className="gallery-card-loc">
                          <MapPin size={11} /> {item.location}
                        </span>
                      )}
                    </div>
                    <h2 className="gallery-card-title">{item.title}</h2>
                    <p className="gallery-card-desc">{item.description}</p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Enlarged Modal + Full-Screen Viewer */}
      <dialog
        ref={dialogRef}
        className="neo-lightbox"
        data-lenis-prevent
        onClick={(e) => {
          if (e.target === dialogRef.current) closeModal();
        }}
      >
        {selectedItem && (
          <>
            <div className="neo-lightbox-head">
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 700, color: '#F5C400' }}>
                {selectedItem.category} {selectedItem.location ? `• ${selectedItem.location}` : ''}
              </span>
              <button type="button" className="btn btn-gold btn-sm" onClick={closeModal} aria-label="Close modal">
                <X size={15} /> Close
              </button>
            </div>

            <div className="neo-lightbox-scroll" data-lenis-prevent>
              <div
                className="neo-lightbox-media is-zoomable"
                onClick={() => setIsFullscreen(true)}
              >
                <img
                  src={selectedItem.imageUrl}
                  alt={selectedItem.title}
                  style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                />
                <button
                  type="button"
                  className="neo-fullscreen-trigger"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsFullscreen(true);
                  }}
                >
                  <Maximize2 size={14} strokeWidth={2.6} /> Full Screen
                </button>
              </div>
              <div className="neo-lightbox-body">
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(20px, 2.8vw, 26px)', fontWeight: 800, margin: 0 }}>
                  {selectedItem.title}
                </h3>
                <p style={{ margin: 0, fontSize: 15, color: 'var(--muted)', lineHeight: 1.6 }}>
                  {selectedItem.description}
                </p>
              </div>
            </div>

            <div className="neo-lightbox-foot">
              <button
                type="button"
                className="btn btn-gold"
                onClick={() => {
                  const title = selectedItem.title;
                  closeModal();
                  onOpenConsultation?.(`Consultation regarding: ${title}`);
                }}
              >
                <Calendar size={15} /> Book Consultation for Similar Project
              </button>
              <button type="button" className="btn btn-sm" onClick={() => setIsFullscreen(true)}>
                <Maximize2 size={14} /> View Full Screen
              </button>
            </div>

            {isFullscreen && (
              <div
                className="neo-fullscreen-viewer"
                onClick={() => setIsFullscreen(false)}
                role="dialog"
                aria-label={`${selectedItem.title} full screen`}
              >
                <div className="neo-fullscreen-bar" onClick={(e) => e.stopPropagation()}>
                  <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 16, color: '#FFFFFF' }}>
                    {selectedItem.title}
                  </span>
                  <button type="button" className="btn btn-gold btn-sm" onClick={() => setIsFullscreen(false)}>
                    <X size={15} /> Exit Full Screen
                  </button>
                </div>
                <div className="neo-fullscreen-stage">
                  <img
                    src={selectedItem.imageUrl}
                    alt={selectedItem.title}
                    onClick={(e) => e.stopPropagation()}
                  />
                </div>
              </div>
            )}
          </>
        )}
      </dialog>
    </div>
  );
}
