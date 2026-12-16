import React from 'react';
import { useSiteContent } from '../context/SiteContentContext';

export default function VisionMissionStorySection() {
  const { content } = useSiteContent();
  const { visionMission, mdIntroduction, tripartiteDivisions } = content;

  if (!visionMission && !mdIntroduction) return null;

  return (
    <section id="vision-mission" className="section section-bordered bg-steel" style={{ scrollMarginTop: 96 }}>
      <div className="container">
        {/* 1. Vision & Mission */}
        {visionMission && (
          <div>
            <div className="split-head" style={{ marginBottom: 28 }}>
              <div>
                <span className="mono-tag" style={{ marginBottom: 14, background: '#F5C400' }}>
                  <span className="dot" /> {visionMission.eyebrow}
                </span>
                <h2 className="flex-head">
                  Our Mission
                  <br />
                  &amp; Vision.
                </h2>
              </div>
              <p className="lede">
                Guided by safe modern engineering methods, continuous technical refresher training,
                and lasting partnerships with our clients and host communities nationwide.
              </p>
            </div>

            <div className="vm-grid">
              <article className="vm-card is-mission">
                <span className="mono-tag is-dark">{visionMission.mission.code}</span>
                <h3 className="vm-title">{visionMission.mission.title}</h3>
                <p className="vm-body">{visionMission.mission.body}</p>
                <ul className="tripartite-list">
                  {(visionMission.mission.highlights || []).map((item, idx) => (
                    <li key={idx}>
                      <span className="tripartite-bullet" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </article>

              <article className="vm-card is-vision">
                <span className="mono-tag" style={{ background: '#F5C400' }}>
                  {visionMission.vision.code}
                </span>
                <h3 className="vm-title">{visionMission.vision.title}</h3>
                <p className="vm-body">{visionMission.vision.body}</p>
                <ul className="tripartite-list">
                  {(visionMission.vision.highlights || []).map((item, idx) => (
                    <li key={idx}>
                      <span className="tripartite-bullet" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </article>
            </div>
          </div>
        )}

        {/* 2. Our Story — Official Corporate Introduction (Since 1992) */}
        {mdIntroduction && (
          <div id="story" style={{ marginTop: 64, scrollMarginTop: 96 }}>
            <div className="split-head" style={{ marginBottom: 28 }}>
              <div>
                <span className="mono-tag is-paper" style={{ marginBottom: 14 }}>
                  <span className="dot" /> OUR STORY // SINCE 1992
                </span>
                <h2 className="flex-head">
                  Built on Nigerian
                  <br />
                  engineering trust.
                </h2>
              </div>
              <p className="lede">
                Over three decades of indigenous engineering, manufacturing, and nationwide supply
                excellence—structured to serve governments, oil &amp; gas leaders, and private industry.
              </p>
            </div>

            <div className="md-intro-card">
              <div className="md-intro-head">
                <span className="mono-tag" style={{ background: '#F5C400' }}>
                  <span className="dot" /> {mdIntroduction.eyebrow}
                </span>
                <span className="mono-tag is-paper">SAFE MODERN INNOVATION &amp; HSE</span>
              </div>
              <h3 className="md-intro-title">{mdIntroduction.heading}</h3>
              <div className="md-intro-body">
                {(mdIntroduction.paragraphs || []).map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>
              <div className="md-intro-footer">
                <div>
                  <div className="md-sign-name">{mdIntroduction.signatoryName}</div>
                  <div className="md-sign-role">{mdIntroduction.signatoryRole}</div>
                </div>
                <div className="md-intro-pills">
                  <span className="mono-tag is-paper">SINCE 1992</span>
                  <span className="mono-tag is-dark">NATIONWIDE BOARD</span>
                  <span className="mono-tag">ECOSYSTEM PROTECTION</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 3. Tripartite Operational Frame (ROENG • ROM • ROS) */}
        {Array.isArray(tripartiteDivisions) && tripartiteDivisions.length > 0 && (
          <div style={{ marginTop: 56 }}>
            <div className="split-head" style={{ marginBottom: 28 }}>
              <div>
                <span className="mono-tag is-dark" style={{ marginBottom: 14 }}>
                  <span className="dot" /> TRIPARTITE OPERATIONAL FRAME
                </span>
                <h2 className="flex-head">
                  Three specialized
                  <br />
                  divisions.
                </h2>
              </div>
              <p className="lede">
                Rojel Nigeria Limited operates through a unified tripartite structure—combining
                engineering construction, in-house manufacturing, and nationwide technical supply.
              </p>
            </div>

            <div className="tripartite-grid">
              {tripartiteDivisions.map((div) => (
                <article key={div.code} className="tripartite-card">
                  <div className="tripartite-top">
                    <span
                      className="tripartite-code"
                      style={{ background: div.accent || '#F5C400' }}
                    >
                      {div.code}
                    </span>
                    <span className="tripartite-sub">{div.subtitle}</span>
                  </div>
                  <h3 className="tripartite-name">{div.name}</h3>
                  <p className="tripartite-desc">{div.description}</p>
                  <ul className="tripartite-list">
                    {(div.highlights || []).map((item, idx) => (
                      <li key={idx}>
                        <span className="tripartite-bullet" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
