import React, { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUp, Compass, Sparkles, X } from 'lucide-react';

export default function SiteTour({
  steps,
  storageKey,
  tourLabel = 'Take a Tour',
  enabled = true,
  onScrollToTarget,
  onScrollToTop,
  onStepChange,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);
  const [hasSeen, setHasSeen] = useState(() => {
    try {
      return Boolean(localStorage.getItem(storageKey));
    } catch {
      return false;
    }
  });
  const [spotRect, setSpotRect] = useState(null);
  const [cardPlacement, setCardPlacement] = useState('bottom'); // 'top' | 'bottom'
  const [showTopBtn, setShowTopBtn] = useState(false);

  const currentStep = steps[stepIdx] || null;

  // Auto-open on first visit after initial hero entrance settles
  useEffect(() => {
    if (!enabled || hasSeen || !steps?.length) return;
    const timer = setTimeout(() => {
      setStepIdx(0);
      setIsOpen(true);
    }, 1150);
    return () => clearTimeout(timer);
  }, [enabled, hasSeen, steps?.length]);

  // Track scroll position for Back-to-Top button visibility
  useEffect(() => {
    const onScroll = () => {
      setShowTopBtn(window.scrollY > 280);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const markSeenAndClose = useCallback(() => {
    setIsOpen(false);
    setHasSeen(true);
    try {
      localStorage.setItem(storageKey, '1');
    } catch {
      // ignore storage quota errors
    }
  }, [storageKey]);

  const startTour = useCallback(() => {
    setStepIdx(0);
    setIsOpen(true);
  }, []);

  const goNext = useCallback(() => {
    if (stepIdx < steps.length - 1) {
      setStepIdx((i) => i + 1);
    } else {
      markSeenAndClose();
    }
  }, [stepIdx, steps.length, markSeenAndClose]);

  const goPrev = useCallback(() => {
    setStepIdx((i) => Math.max(0, i - 1));
  }, []);

  // Keyboard support (Escape to close, arrows to step)
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') markSeenAndClose();
      if (e.key === 'ArrowRight') goNext();
      if (e.key === 'ArrowLeft') goPrev();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, markSeenAndClose, goNext, goPrev]);

  // Measure target element & smartly position floating card away from the spotlight
  const measureTarget = useCallback(() => {
    if (!isOpen || !currentStep?.selector) {
      setSpotRect(null);
      setCardPlacement('bottom');
      return;
    }
    const el = document.querySelector(currentStep.selector);
    if (!el) {
      setSpotRect(null);
      setCardPlacement('bottom');
      return;
    }
    const r = el.getBoundingClientRect();
    const pad = 6;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    // Clamp tall sections to a clean visible spotlight frame so user sees content clearly
    const top = Math.max(10, Math.min(r.top - pad, vh - 120));
    const left = Math.max(8, r.left - pad);
    const width = Math.min(r.width + pad * 2, vw - left - 8);
    const maxSpotH = Math.min(vh * 0.48, vh - top - 16);
    const height = Math.max(56, Math.min(r.height + pad * 2, maxSpotH));
    setSpotRect({ top, left, width, height });

    // Smart placement: if spotlight sits in lower half of screen, float tour card at TOP!
    const spotCenterY = top + height / 2;
    setCardPlacement(spotCenterY > vh * 0.52 ? 'top' : 'bottom');
  }, [isOpen, currentStep]);

  useEffect(() => {
    if (!isOpen || !currentStep) return;
    onStepChange?.(currentStep, stepIdx);

    if (currentStep.selector) {
      const el = document.querySelector(currentStep.selector);
      if (el) {
        if (onScrollToTarget) {
          onScrollToTarget(currentStep.selector);
        } else {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }
    }

    // Re-measure during and after smooth scroll settles
    const t1 = setTimeout(measureTarget, 80);
    const t2 = setTimeout(measureTarget, 380);
    const t3 = setTimeout(measureTarget, 750);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [isOpen, stepIdx, currentStep, onScrollToTarget, onStepChange, measureTarget]);

  useLayoutEffect(() => {
    if (!isOpen) return;
    window.addEventListener('scroll', measureTarget, { passive: true });
    window.addEventListener('resize', measureTarget);
    return () => {
      window.removeEventListener('scroll', measureTarget);
      window.removeEventListener('resize', measureTarget);
    };
  }, [isOpen, measureTarget]);

  const handleBackToTop = () => {
    if (onScrollToTop) {
      onScrollToTop();
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  if (!enabled) return null;

  return (
    <>
      {/* Interactive Spotlight Tour Overlay */}
      {isOpen && currentStep && (
        <div className="tour-overlay" role="dialog" aria-modal="true" aria-label="Interactive website tour">
          {spotRect ? (
            <div
              className="tour-spotlight"
              style={{
                top: spotRect.top,
                left: spotRect.left,
                width: spotRect.width,
                height: spotRect.height,
              }}
            />
          ) : (
            <div className="tour-backdrop" />
          )}

          <div className={`tour-card ${cardPlacement === 'top' ? 'is-top' : 'is-bottom'}`} data-lenis-prevent>
            <div className="tour-card-head">
              <span className="tour-step-pill">
                <Sparkles size={12} /> STEP {stepIdx + 1} OF {steps.length}
              </span>
              <button
                type="button"
                className="tour-close-btn"
                onClick={markSeenAndClose}
                aria-label="Close tour"
              >
                <X size={15} strokeWidth={2.8} />
              </button>
            </div>

            <div className="tour-card-body">
              <h3 className="tour-title">{currentStep.title}</h3>
              <p className="tour-desc">{currentStep.description}</p>
            </div>

            <div className="tour-dots" aria-hidden="true">
              {steps.map((s, idx) => (
                <button
                  key={s.id || idx}
                  type="button"
                  className={`tour-dot ${idx === stepIdx ? 'is-active' : ''}`}
                  onClick={() => setStepIdx(idx)}
                  aria-label={`Go to step ${idx + 1}`}
                />
              ))}
            </div>

            <div className="tour-card-foot">
              <button type="button" className="tour-skip-link" onClick={markSeenAndClose}>
                Skip tour
              </button>
              <div style={{ display: 'flex', gap: 8 }}>
                {stepIdx > 0 && (
                  <button type="button" className="btn btn-sm" onClick={goPrev}>
                    <ArrowLeft size={14} /> Back
                  </button>
                )}
                <button type="button" className="btn btn-gold btn-sm" onClick={goNext}>
                  {stepIdx === steps.length - 1 ? 'Finish' : 'Next'} <ArrowRight size={14} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Floating Bottom-Right Utility Dock: Back-to-Top + Replay Tour */}
      <div className="floating-utility-dock" aria-label="Quick navigation tools">
        {showTopBtn && (
          <button
            type="button"
            className="dock-btn dock-top-btn"
            onClick={handleBackToTop}
            aria-label="Back to top"
            title="Back to top"
          >
            <ArrowUp size={17} strokeWidth={2.8} />
            <span className="dock-btn-label">Top</span>
          </button>
        )}

        {hasSeen && !isOpen && (
          <button
            type="button"
            className="dock-btn dock-tour-btn"
            onClick={startTour}
            aria-label={tourLabel}
            title={tourLabel}
          >
            <Compass size={16} strokeWidth={2.7} />
            <span>{tourLabel}</span>
          </button>
        )}
      </div>
    </>
  );
}
