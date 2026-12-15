import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useSiteContent } from '../context/SiteContentContext';

gsap.registerPlugin(ScrollTrigger);

export default function ImpactMetricsBand() {
  const { content } = useSiteContent();
  const targetCount = content.competences.length;
  const secRef = useRef(null);
  const [count, setCount] = useState(targetCount);

  useEffect(() => {
    setCount(targetCount);
  }, [targetCount]);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const obj = { val: 0 };
    const ctx = gsap.context(() => {
      gsap.to(obj, {
        val: targetCount,
        duration: 1.4,
        ease: 'power3.out',
        onUpdate: () => setCount(Math.round(obj.val)),
        scrollTrigger: {
          trigger: secRef.current,
          start: 'top 80%',
          once: true,
        },
      });
    }, secRef);
    return () => ctx.revert();
  }, [targetCount]);

  return (
    <section id="impact" ref={secRef} className="section section-bordered bg-butter">
      <div className="container">
        <div className="impact-grid">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <p className="colossal-num" aria-label="17 plus core engineering competences">
              {count}+
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              <span className="mono-tag is-paper">ROENG • ENGINEERS</span>
              <span className="mono-tag">ROM • MANUFACTURING</span>
              <span className="mono-tag is-dark">ROS • MERCHANTS</span>
            </div>
            <p style={{ margin: 0, fontWeight: 700, fontSize: 16, maxWidth: '40ch' }}>
              Proven indigenous engineering competences delivered since 1992 for state &amp; federal governments, oil &amp; gas multinationals, private firms, and individuals across Nigeria.
            </p>
          </div>

          <div className="stat-tiles">
            <div className="stat-tile">
              <div className="stat-bar" />
              <div className="stat-val">{content.company?.foundedYear || '1992'}</div>
              <div className="stat-lbl">ESTABLISHED</div>
              <div className="stat-sub">30+ years serving governments, oil &amp; gas &amp; private industry</div>
            </div>
            <div className="stat-tile">
              <div className="stat-bar" />
              <div className="stat-val">3</div>
              <div className="stat-lbl">TRIPARTITE DIVISIONS</div>
              <div className="stat-sub">Rojel Engineers (ROENG), Manufacturing (ROM) &amp; Supplies (ROS)</div>
            </div>
            <div className="stat-tile">
              <div className="stat-bar" />
              <div className="stat-val">{content.offices.length}</div>
              <div className="stat-lbl">REGIONAL HUBS</div>
              <div className="stat-sub">Enugu Head Office, Port Harcourt &amp; Abuja — Onshore, Swamp &amp; Offshore</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
