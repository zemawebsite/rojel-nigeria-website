import React, { useEffect, useRef } from 'react';
import { useSiteContent } from '../context/SiteContentContext';

export default function LeadershipAndRoadmap() {
  const { content } = useSiteContent();
  const lanyardRefs = useRef([]);
  const physRef = useRef([]);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    // DevFest-exact damped spring pendulum physics (v += -a * 0.012; v *= 0.965; a += v)
    physRef.current = content.leadership.map((_, i) => ({
      a: i % 2 === 0 ? 0.08 : -0.07,
      v: i % 2 === 0 ? 0.012 : -0.01,
    }));

    let rafId;
    const loop = () => {
      physRef.current.forEach((p, i) => {
        p.v += -p.a * 0.012;
        p.v *= 0.965;
        p.a += p.v;
        const el = lanyardRefs.current[i];
        if (el) {
          el.style.transform = `rotate(${(p.a * 180) / Math.PI}deg)`;
        }
      });
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [content.leadership.length]);

  const kick = (idx, force) => {
    if (physRef.current[idx]) {
      physRef.current[idx].v += force;
    }
  };

  return (
    <section id="leadership" className="section section-bordered bg-steel">
      <div className="container">
        {/* Part A: Executive Leadership Hanging Lanyard Rail */}
        <div className="split-head" style={{ marginBottom: 16 }}>
          <div>
            <span className="mono-tag" style={{ marginBottom: 16 }}>
              <span className="dot" /> EXECUTIVE LEADERSHIP &amp; EPC GOVERNANCE
            </span>
            <h2 className="flex-head">
              Led by seasoned
              <br />
              engineers.
            </h2>
          </div>
          <p className="lede">
            Guided by hands-on engineering principals committed to structural integrity, timely
            delivery, and HSE compliance. Hover or tap either badge to feel the hanging lanyard
            pendulum physics.
          </p>
        </div>

        <div className="rail-wrap">
          <div className="rail-bar" aria-hidden="true" />
          <div className="lanyards">
            {content.leadership.map((leader, idx) => (
              <div
                key={leader.name}
                ref={(el) => {
                  lanyardRefs.current[idx] = el;
                }}
                className="lanyard"
                onMouseMove={(e) => kick(idx, Math.max(-0.025, Math.min(0.025, e.movementX * 0.0012)))}
                onClick={() => kick(idx, idx === 0 ? 0.045 : -0.045)}
                title="Hover or click to swing"
              >
                <div className={`lanyard-strap ${leader.strap === 'ink' ? 'is-ink' : ''}`} />
                <div className="lanyard-clip" />
                <article className="id-card" style={{ background: idx === 0 ? '#FFFFFF' : '#FFFBEF' }}>
                  <div className="id-hole" aria-hidden="true" />
                  <div className="id-header">
                    <div className="id-avatar" style={{ background: leader.accent }}>
                      {leader.initials}
                    </div>
                    <div>
                      <span
                        className="mono-tag"
                        style={{
                          padding: '4px 10px',
                          fontSize: 10,
                          marginBottom: 6,
                          background: leader.accent,
                        }}
                      >
                        {leader.badge}
                      </span>
                      <h3
                        style={{
                          fontFamily: 'var(--font-display)',
                          fontSize: 22,
                          fontWeight: 800,
                          margin: 0,
                          lineHeight: 1.15,
                        }}
                      >
                        {leader.name}
                      </h3>
                      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--muted)', marginTop: 3 }}>
                        {leader.role} • ROJEL NIG. LTD
                      </div>
                    </div>
                  </div>
                  <div className="id-dash">
                    <strong>Focus:</strong> {leader.tag}
                    <p style={{ margin: '10px 0 0', fontStyle: 'italic', color: 'var(--ink)' }}>
                      “{leader.quote}”
                    </p>
                  </div>
                </article>
              </div>
            ))}
          </div>
        </div>

        {/* Part B: 5-Stage EPC Delivery Roadmap (DevFest .road Stacked Cards) */}
        <div className="split-head" style={{ marginTop: 64, marginBottom: 32 }}>
          <div>
            <span className="mono-tag is-paper" style={{ marginBottom: 14 }}>
              <span className="dot" /> 5-STAGE EPC EXECUTION METHODOLOGY
            </span>
            <h2 className="flex-head">
              How Rojel
              <br />
              delivers.
            </h2>
          </div>
          <p className="lede">
            A repeatable five-stage engineering methodology uniting geotechnical design, steel
            manufacturing, field construction, pipeline hook-ups, and lifecycle facility management.
          </p>
        </div>

        <div className="ep-stack">
          {content.roadmap.map((stage) => (
            <div key={stage.num} className="ep-card">
              <div className="ep-chip" style={{ background: stage.chipBg }}>
                {stage.num}
              </div>
              <div>
                <h3
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: 22,
                    fontWeight: 800,
                    margin: '0 0 4px',
                  }}
                >
                  {stage.title}
                </h3>
                <p style={{ margin: 0, fontSize: 14.5, color: 'var(--muted)' }}>{stage.desc}</p>
              </div>
              <span className="mono-tag is-paper ep-badge">{stage.badge}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
