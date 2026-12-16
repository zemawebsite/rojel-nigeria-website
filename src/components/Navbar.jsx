import React, { useEffect, useState } from 'react';
import { ArrowRight, Phone, X } from 'lucide-react';
import { RojelLogo } from './RojelArtwork';
import { COMPANY } from '../data/rojelData';

const NAV_ITEMS = [
  { label: 'Mission & Vision', href: '#vision-mission' },
  { label: 'Services', href: '#flagship' },
  { label: 'Mission & Vision', href: '#vision-mission' },
  { label: 'Projects', href: '#reel' },
  { label: '17 Competences', href: '#competences' },
  { label: 'Leadership', href: '#leadership' },
  { label: 'Offices', href: '#offices' },
  { label: 'FAQ', href: '#faq' },
];

export default function Navbar({ onNavigate, onOpenConsultation }) {
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (!menuOpen && y > 400 && y > lastY + 8) {
        setHidden(true);
      } else if (y < lastY - 6 || y <= 140) {
        setHidden(false);
      }
      lastY = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [menuOpen]);

  const handleLink = (e, href) => {
    e.preventDefault();
    setMenuOpen(false);
    onNavigate?.(href);
  };

  return (
    <>
      <header className={`nav-outer ${hidden ? 'is-hidden' : ''}`}>
        <nav className="nav-pill" aria-label="Primary navigation">
          <a href="#top" onClick={(e) => handleLink(e, '#top')} aria-label="Rojel Nigeria Limited Home">
            <RojelLogo compact />
          </a>

          <div className="nav-links">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="nav-link"
                onClick={(e) => handleLink(e, item.href)}
              >
                {item.label}
              </a>
            ))}
          </div>

          <button
            type="button"
            onClick={() => onOpenConsultation?.()}
            className="btn btn-gold btn-sm nav-desktop-cta"
          >
            Book Consultation <ArrowRight size={15} strokeWidth={2.8} />
          </button>

          <button
            type="button"
            className="btn btn-gold btn-sm nav-menu-btn"
            onClick={() => setMenuOpen((o) => !o)}
            aria-expanded={menuOpen}
            aria-label="Toggle navigation menu"
          >
            {menuOpen ? (
              <>
                Close <X size={15} strokeWidth={2.8} />
              </>
            ) : (
              'Menu'
            )}
          </button>
        </nav>
      </header>

      <div className={`mobile-sheet ${menuOpen ? 'is-open' : ''}`} aria-hidden={!menuOpen}>
        <div className="mobile-sheet-links">
          {NAV_ITEMS.map((item) => (
            <a key={item.href} href={item.href} onClick={(e) => handleLink(e, item.href)}>
              {item.label}
            </a>
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <button
            type="button"
            className="btn btn-dark"
            onClick={() => {
              setMenuOpen(false);
              onOpenConsultation?.();
            }}
          >
            Book Consultation <ArrowRight size={16} />
          </button>
          <a href={`tel:${COMPANY.primaryPhone}`} className="btn">
            <Phone size={15} /> Call {COMPANY.primaryPhone}
          </a>
        </div>
      </div>
    </>
  );
}
