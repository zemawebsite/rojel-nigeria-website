import React from 'react';

export default function MarqueeRibbon({ items, variant = 'dark' }) {
  const isGold = variant === 'gold';
  return (
    <div className="marquee-wrap" aria-hidden="true">
      <div className={`marquee-band ${isGold ? 'is-gold' : ''}`}>
        <div className="marquee-track">
          {[0, 1].map((dup) => (
            <div key={dup} className="marquee-group">
              {items.map((text, idx) => (
                <React.Fragment key={`${dup}-${idx}`}>
                  <span>{text}</span>
                  <span className="marquee-star">★</span>
                </React.Fragment>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
