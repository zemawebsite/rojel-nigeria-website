import React, { useState } from 'react';
import { Check, Download, Mail, Phone, Send } from 'lucide-react';
import { RojelLogo } from './RojelArtwork';
import { useSiteContent } from '../context/SiteContentContext';

const TERRAINS = ['Onshore', 'Swamp / Delta', 'Offshore / Marine'];
const HUBS = ['Enugu (HQ)', 'Port Harcourt', 'Abuja, FCT'];

export default function ProjectBriefBuilder({ briefState, setBriefState }) {
  const { content, submitProjectInquiry } = useSiteContent();
  const { company, competences } = content;
  const [copied, setCopied] = useState(false);
  const [submittedNotice, setSubmittedNotice] = useState(false);

  const update = (key, val) => setBriefState((prev) => ({ ...prev, [key]: val }));

  const handleDispatch = async (e) => {
    e.preventDefault();
    await submitProjectInquiry({
      name: briefState.name,
      org: briefState.org,
      contact: briefState.contact,
      discipline: briefState.discipline,
      terrain: briefState.terrain,
      hub: briefState.hub,
      notes: briefState.notes,
    });
    setSubmittedNotice(true);
    setTimeout(() => setSubmittedNotice(false), 5000);
  };

  const handleEmailLaunch = () => {
    const subject = encodeURIComponent(
      `[Project Inquiry] ${briefState.discipline} — ${briefState.org || briefState.name || 'New Client'}`
    );
    const body = encodeURIComponent(
      `ROJEL NIGERIA LIMITED — PROJECT BRIEF\n` +
        `=====================================\n` +
        `Client Name: ${briefState.name || 'Not specified'}\n` +
        `Organization: ${briefState.org || 'Not specified'}\n` +
        `Phone / Email: ${briefState.contact || 'Not specified'}\n` +
        `Primary Competence: ${briefState.discipline}\n` +
        `Operating Terrain: ${briefState.terrain}\n` +
        `Preferred Rojel Hub: ${briefState.hub}\n\n` +
        `Project Notes:\n${briefState.notes || 'Please contact us to discuss tender scope and mobilization.'}\n`
    );
    window.location.href = `mailto:${company.primaryEmail}?cc=${company.associateEmail}&subject=${subject}&body=${body}`;
  };

  const handleDownloadCard = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 720;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Warm cream frame + Carbon card + Gold accent
    ctx.fillStyle = '#FFFBEF';
    ctx.fillRect(0, 0, 1080, 720);

    ctx.fillStyle = '#1E1E1E';
    ctx.fillRect(58, 68, 974, 594);

    ctx.fillStyle = '#141417';
    ctx.fillRect(48, 56, 974, 594);
    ctx.strokeStyle = '#1E1E1E';
    ctx.lineWidth = 8;
    ctx.strokeRect(48, 56, 974, 594);

    // Top Gold Ribbon
    ctx.fillStyle = '#F5C400';
    ctx.fillRect(48, 56, 974, 110);
    ctx.fillStyle = '#1E1E1E';
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText('ROJEL NIGERIA LIMITED — PROJECT BRIEF', 88, 122);

    ctx.fillStyle = '#FFE7A5';
    ctx.fillRect(88, 200, 894, 210);
    ctx.strokeStyle = '#F5C400';
    ctx.lineWidth = 4;
    ctx.strokeRect(88, 200, 894, 210);

    ctx.fillStyle = '#1E1E1E';
    ctx.font = 'bold 20px monospace';
    ctx.fillText(`TERRAIN: ${briefState.terrain.toUpperCase()}  •  HUB: ${briefState.hub.toUpperCase()}`, 116, 248);

    ctx.font = 'bold 30px sans-serif';
    const disc = briefState.discipline.slice(0, 56);
    ctx.fillText(disc, 116, 304);

    ctx.font = '22px sans-serif';
    ctx.fillText(`Client: ${briefState.name || 'Prospective Partner'} (${briefState.org || 'Organization'})`, 116, 360);

    ctx.fillStyle = '#F5C400';
    ctx.font = 'bold 20px monospace';
    ctx.fillText('DIRECT DESK & HEAD OFFICE', 88, 472);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '24px sans-serif';
    ctx.fillText(`${company.primaryPhoneFormatted}  •  ${company.primaryEmail}`, 88, 514);
    ctx.font = '20px sans-serif';
    ctx.fillStyle = '#D4D4D8';
    ctx.fillText(`Associate Desk: ${company.associateEmail}`, 88, 552);
    ctx.fillText(company.headOfficeAddress, 88, 592);

    const a = document.createElement('a');
    a.download = `rojel-project-brief-${Date.now()}.png`;
    a.href = canvas.toDataURL('image/png');
    a.click();
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(`${company.primaryEmail}, ${company.associateEmail}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <section id="brief" className="section bg-cream">
      <div className="container">
        <div className="maker-grid">
          <form onSubmit={handleDispatch} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div>
              <span className="mono-tag" style={{ marginBottom: 14 }}>
                <span className="dot" /> INTERACTIVE PROJECT BRIEF BUILDER
              </span>
              <h2 className="flex-head">
                Scope your
                <br />
                next project.
              </h2>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
              <div className="neo-field">
                <label htmlFor="brief-name">Your Name</label>
                <input
                  id="brief-name"
                  className="neo-input"
                  type="text"
                  placeholder="Engr. Chinedu Okafor"
                  value={briefState.name}
                  onChange={(e) => update('name', e.target.value)}
                />
              </div>
              <div className="neo-field">
                <label htmlFor="brief-org">Organization / Ministry</label>
                <input
                  id="brief-org"
                  className="neo-input"
                  type="text"
                  placeholder="Energy / Public Works / Private Corp"
                  value={briefState.org}
                  onChange={(e) => update('org', e.target.value)}
                />
              </div>
            </div>

            <div className="neo-field">
              <label htmlFor="brief-contact">Email or Phone Number</label>
              <input
                id="brief-contact"
                className="neo-input"
                type="text"
                placeholder="name@company.com or 0803..."
                value={briefState.contact}
                onChange={(e) => update('contact', e.target.value)}
              />
            </div>

            <div className="neo-field">
              <label htmlFor="brief-discipline">Primary Engineering Competence ({competences.length})</label>
              <select
                id="brief-discipline"
                className="neo-select"
                value={briefState.discipline}
                onChange={(e) => update('discipline', e.target.value)}
              >
                {competences.map((c) => (
                  <option key={c.num} value={c.text}>
                    {c.num}. {c.text}
                  </option>
                ))}
              </select>
            </div>

            <div className="neo-field">
              <span className="neo-field-label">Operating Terrain</span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                {TERRAINS.map((ter) => (
                  <button
                    key={ter}
                    type="button"
                    className={`filter-tab ${briefState.terrain === ter ? 'is-active' : ''}`}
                    onClick={() => update('terrain', ter)}
                  >
                    {briefState.terrain === ter ? '● ' : '○ '}
                    {ter}
                  </button>
                ))}
              </div>
            </div>

            <div className="neo-field">
              <span className="neo-field-label">Nearest Mobilization Hub</span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                {HUBS.map((hub) => (
                  <button
                    key={hub}
                    type="button"
                    className={`filter-tab ${briefState.hub === hub ? 'is-active' : ''}`}
                    onClick={() => update('hub', hub)}
                  >
                    {hub}
                  </button>
                ))}
              </div>
            </div>

            <div className="neo-field">
              <label htmlFor="brief-notes">Location &amp; Scope Summary</label>
              <textarea
                id="brief-notes"
                rows={3}
                className="neo-textarea"
                placeholder="Share site location, approximate scope, and target mobilization date..."
                value={briefState.notes}
                onChange={(e) => update('notes', e.target.value)}
              />
            </div>

            {submittedNotice && (
              <div
                style={{
                  background: '#10B981',
                  color: '#FFFFFF',
                  border: '3px solid #1E1E1E',
                  borderRadius: 14,
                  padding: '12px 16px',
                  fontWeight: 700,
                  boxShadow: '0 4px 0 #1E1E1E',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  flexWrap: 'wrap',
                }}
              >
                <span>✓ Project brief saved to Rojel Admin Inbox!</span>
                <button type="button" className="btn btn-sm" onClick={handleEmailLaunch}>
                  Also Open Email App
                </button>
              </div>
            )}

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 4 }}>
              <button type="submit" className="btn btn-gold">
                <Send size={15} /> Submit Brief to Rojel Desk
              </button>
              <button type="button" className="btn" onClick={handleDownloadCard}>
                <Download size={15} /> Save Brief Card (PNG)
              </button>
            </div>
          </form>

          {/* Live Tilted +2deg Neo-Brutalist Project Brief Preview Card */}
          <div className="brief-preview-stage">
            <aside className="brief-preview-card" aria-label="Live project brief preview">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                <RojelLogo dark compact />
                <span className="mono-tag" style={{ borderColor: '#FFFFFF' }}>
                  LIVE BRIEF
                </span>
              </div>

              <div
                style={{
                  background: '#FFE7A5',
                  color: '#1E1E1E',
                  border: '3px solid #F5C400',
                  borderRadius: 16,
                  padding: 20,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                }}
              >
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700 }}>
                  {briefState.terrain.toUpperCase()} • {briefState.hub.toUpperCase()}
                </span>
                <h3
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: 22,
                    fontWeight: 800,
                    lineHeight: 1.2,
                    margin: 0,
                  }}
                >
                  {briefState.discipline}
                </h3>
                <p style={{ margin: 0, fontSize: 13.5, fontWeight: 600 }}>
                  Prepared for: {briefState.name || 'Prospective Client'}{' '}
                  {briefState.org ? `(${briefState.org})` : ''}
                </p>
                {briefState.notes && (
                  <p style={{ margin: 0, fontSize: 13, color: '#3F3F46', borderTop: '2px dashed #1E1E1E', paddingTop: 10 }}>
                    {briefState.notes}
                  </p>
                )}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, color: '#F5C400' }}>
                  DIRECT ENGINEERING DESK
                </span>
                <a
                  href={`tel:${company.primaryPhone}`}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: 15 }}
                >
                  <Phone size={15} color="#F5C400" /> {company.primaryPhoneFormatted} ({company.primaryPhone})
                </a>
                <a
                  href={`mailto:${company.primaryEmail}`}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13.5, color: '#E4E4E7' }}
                >
                  <Mail size={14} color="#F5C400" /> {company.primaryEmail}
                </a>
                <a
                  href={`mailto:${company.associateEmail}`}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13.5, color: '#E4E4E7', wordBreak: 'break-all' }}
                >
                  <Mail size={14} color="#F5C400" /> {company.associateEmail}
                </a>
              </div>

              <button type="button" className="btn btn-butter btn-sm" onClick={handleCopyEmail}>
                {copied ? (
                  <>
                    <Check size={14} /> Emails Copied to Clipboard
                  </>
                ) : (
                  'Copy Both Engineering Emails'
                )}
              </button>
            </aside>
          </div>
        </div>
      </div>
    </section>
  );
}
