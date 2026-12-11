import React from 'react';
import { ArrowRight } from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';

export default function FaqAndPitch({ onNavigate }) {
  const { content } = useSiteContent();
  return (
    <section id="faq" className="section section-bordered bg-steel">
      <div className="container">
        {/* DevFest .pitch Consultation Banner */}
        <aside className="pitch-banner">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxWidth: 720 }}>
            <span className="mono-tag is-paper" style={{ alignSelf: 'flex-start' }}>
              <span className="dot" /> EPC CONTRACTS &amp; JOINT VENTURES
            </span>
            <h3
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(26px, 3vw, 38px)',
                fontWeight: 800,
                lineHeight: 1.1,
                margin: 0,
              }}
            >
              Need an engineering partner built for complex Nigerian terrain?
            </h3>
            <p style={{ margin: 0, fontSize: 15.5, color: 'var(--ink)' }}>
              Our Enugu Head Office, Port Harcourt, and Abuja teams deliver major civil
              infrastructure, oilfield pads, marine dredging, and structural steel on schedule.
            </p>
          </div>
          <a
            href="#brief"
            onClick={(e) => {
              e.preventDefault();
              onNavigate?.('#brief');
            }}
            className="btn btn-dark"
          >
            Request Consultation <ArrowRight size={16} />
          </a>
        </aside>

        {/* Sticky-Intro FAQ Grid (DevFest 0.8fr | 1.2fr!) */}
        <div className="faq-grid">
          <div className="faq-sticky">
            <span className="mono-tag" style={{ alignSelf: 'flex-start' }}>
              <span className="dot" /> TECHNICAL FAQ
            </span>
            <h2 className="flex-head">
              Questions
              <br />
              answered.
            </h2>
            <p className="lede">
              Key facts about Rojel Nigeria Limited’s major construction specialization, 17 core
              competences, HSE standards, and tender process.
            </p>
          </div>

          <div className="qa-list">
            {content.faqs.map((item, idx) => (
              <details key={item.q} className="qa" open={idx === 0}>
                <summary>
                  <span>{item.q}</span>
                  <span className="qa-plus" aria-hidden="true" />
                </summary>
                <div className="qa-body">{item.a}</div>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
