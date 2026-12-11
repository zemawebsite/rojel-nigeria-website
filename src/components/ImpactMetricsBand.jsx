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
              <span className="mono-tag is-paper">ENGINEERS</span>
              <span className="mono-tag">MANUFACTURERS</span>
              <span className="mono-tag is-dark">MERCHANTS</span>
            </div>
            <p style={{ margin: 0, fontWeight: 700, fontSize: 16, maxWidth: '38ch' }}>
              Proven core engineering competences executed across Nigeria’s major civil, energy, and marine infrastructure corridors.
            </p>
          </div>

          <div className="stat-tiles">
            <div className="stat-tile">
              <div className="stat-bar" />
              <div className="stat-val">{content.offices.length}</div>
              <div className="stat-lbl">REGIONAL HUBS</div>
              <div className="stat-sub">Enugu Head Office, Port Harcourt &amp; Abuja operations</div>
            </div>
            <div className="stat-tile">
              <div className="stat-bar" />
              <div className="stat-val">3</div>
              <div className="stat-lbl">TERRAINS</div>
              <div className="stat-sub">Onshore urban, swamp Niger Delta &amp; offshore marine</div>
            </div>
            <div className="stat-tile">
              <div className="stat-bar" />
              <div className="stat-val">EPC</div>
              <div className="stat-lbl">TURNKEY SCOPE</div>
              <div className="stat-sub">Civil design, steel fabrication, construction &amp; O&amp;M</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
