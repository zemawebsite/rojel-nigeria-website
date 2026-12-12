import React from 'react';
import { ExternalLink, MapPin, Phone } from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';

export default function RegionalOffices() {
  const { content } = useSiteContent();
  const visibleOffices = content.featureFlags?.showPortHarcourtAndAbuja === false
    ? content.offices.filter((o) => o.featured)
    : content.offices;
  return (
    <section id="offices" className="section section-bordered bg-sand">
      <div className="container">
        <div className="split-head" style={{ marginBottom: 40 }}>
          <div>
            <span className="mono-tag" style={{ marginBottom: 14 }}>
              <span className="dot" /> NATIONWIDE PRESENCE
            </span>
            <h2 className="flex-head">
              Find us across
              <br />
              Nigeria.
            </h2>
          </div>
          <p className="lede">
            Headquartered on the Enugu-Abakaliki Expressway with strategic mobilization hubs in
            Port Harcourt and Abuja to support major construction works nationwide.
          </p>
        </div>

        <div className="offices-grid">
          {visibleOffices.map((office, idx) => {
            const isBlack =
              !office.featured &&
              (office.cardTheme === 'black' || (!office.cardTheme && idx % 2 === 1));
            return (
              <article
                key={office.id}
                className={`office-card ${office.featured ? 'is-featured' : isBlack ? 'is-black' : ''}`}
              >
                <span
                  className={`mono-tag ${
                    office.featured ? 'is-dark' : isBlack ? '' : 'is-butter'
                  }`}
                >
                  {office.tag}
                </span>

                <h3
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: 32,
                    fontWeight: 800,
                    margin: 0,
                    lineHeight: 1.08,
                  }}
                >
                  {office.city}
                </h3>

                <p
                  style={{
                    margin: 0,
                    fontSize: 15,
                    lineHeight: 1.55,
                    display: 'flex',
                    gap: 8,
                    alignItems: 'flex-start',
                    color: isBlack ? 'rgba(255,255,255,0.84)' : 'inherit',
                  }}
                >
                  <MapPin
                    size={18}
                    style={{
                      flexShrink: 0,
                      marginTop: 3,
                      color: isBlack ? '#F5C400' : 'inherit',
                    }}
                  />
                  <span>{office.address}</span>
                </p>

                <div
                  style={{
                    borderTop: isBlack ? '2px dashed rgba(245, 196, 0, 0.45)' : '2px dashed #1E1E1E',
                    paddingTop: 12,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 6,
                    fontFamily: 'var(--font-mono)',
                    fontSize: 12.5,
                    fontWeight: 700,
                    color: isBlack ? '#FFE7A5' : 'inherit',
                  }}
                >
                  {office.phones.map((p) => (
                    <a
                      key={p}
                      href={`tel:${p.replace(/[^+\d]/g, '')}`}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
                    >
                      <Phone size={13} /> {p}
                    </a>
                  ))}
                </div>

                <div style={{ marginTop: 'auto', paddingTop: 10 }}>
                  <a
                    href={office.mapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className={`btn btn-sm ${isBlack ? 'btn-gold' : ''}`}
                  >
                    Open in Google Maps <ExternalLink size={13} />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
