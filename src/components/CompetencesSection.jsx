import React, { useState } from 'react';
import {
  Anchor,
  Building2,
  Factory,
  Flame,
  HardHat,
  Leaf,
} from 'lucide-react';
import { FILTER_TABS } from '../data/rojelData';
import { useSiteContent } from '../context/SiteContentContext';

const PILLAR_ICONS = {
  'civil-transport': HardHat,
  'oil-gas-epc': Flame,
  'marine-hydraulic': Anchor,
  'steel-pipelines': Factory,
  'industrial-buildings': Building2,
  'environmental-fm': Leaf,
};

export default function CompetencesSection({ onSelectCompetence }) {
  const { content } = useSiteContent();
  const [activeTab, setActiveTab] = useState('all');

  const visiblePillars =
    activeTab === 'all'
      ? content.servicePillars
      : content.servicePillars.filter((p) => p.category === activeTab);

  const visibleSchedule =
    activeTab === 'all'
      ? content.competences
      : content.competences.filter((c) => c.category === activeTab);

  return (
    <section id="competences" className="section bg-cream" style={{ paddingTop: 44 }}>
      <div className="container">
        <div className="split-head" style={{ marginBottom: 32 }}>
          <div>
            <span className="mono-tag" style={{ marginBottom: 16 }}>
              <span className="dot" /> OUR SERVICE OFFERING // 17 CORE COMPETENCES
            </span>
            <h2 className="flex-head">
              Six pillars.
              <br />
              Zero gaps.
            </h2>
          </div>
          <p className="lede">
            Filter by engineering discipline to inspect Rojel Nigeria Limited’s complete 17-point
            official capability schedule—from civil design to offshore hook-ups and EPC contracting.
          </p>
        </div>

        {/* DevFest-style interactive filter tabs */}
        <div className="filter-tabs" role="tablist" aria-label="Filter core competences">
          {FILTER_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              className={`filter-tab ${activeTab === tab.id ? 'is-active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* 6 Pillars Grid */}
        <div className="pillars-grid">
          {visiblePillars.map((pillar) => {
            const Icon = PILLAR_ICONS[pillar.id] || HardHat;
            return (
              <article key={pillar.id} className="pillar-card">
                <div className="pillar-top">
                  <div className="pillar-icon">
                    <Icon size={22} strokeWidth={2.5} color="#1E1E1E" />
                  </div>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 700 }}>
                    {pillar.index}
                  </span>
                </div>

                <h3
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: 22,
                    fontWeight: 800,
                    lineHeight: 1.18,
                    margin: 0,
                  }}
                >
                  {pillar.title}
                </h3>

                <p style={{ margin: 0, fontSize: 14.5, color: 'var(--muted)', lineHeight: 1.58 }}>
                  {pillar.description}
                </p>

                <div className="pillar-divider" />

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--muted)' }}>
                    {pillar.scope}
                  </span>
                </div>
              </article>
            );
          })}
        </div>

        {/* Complete 17-Point Technical Schedule Box */}
        <div className="schedule-box">
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 16,
            }}
          >
            <div>
              <span className="mono-tag is-dark" style={{ marginBottom: 10 }}>
                <span className="dot" /> OFFICIAL TECHNICAL SCHEDULE ({visibleSchedule.length}{' '}
                {visibleSchedule.length === 1 ? 'ITEM' : 'ITEMS'})
              </span>
              <h3
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 26,
                  fontWeight: 800,
                  margin: 0,
                  color: '#FFFFFF',
                }}
              >
                Rojel Nigeria Limited — Core Competences Directory
              </h3>
            </div>
            <button
              type="button"
              className="btn btn-gold btn-sm"
              onClick={() => onSelectCompetence?.('EPC contract services')}
            >
              Request Full Capability Statement
            </button>
          </div>

          <div className="schedule-grid">
            {visibleSchedule.map((item) => (
              <div
                key={item.num}
                className="schedule-item"
                style={{ cursor: 'pointer' }}
                onClick={() => onSelectCompetence?.(item.text)}
                title="Click to pre-fill this competence in the Project Brief Builder"
              >
                <span className="schedule-num">{item.num}.</span>
                <span>{item.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
