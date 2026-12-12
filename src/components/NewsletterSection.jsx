import React, { useState } from 'react';
import { Bell, Calendar, CheckCircle2, Mail, Phone, Send } from 'lucide-react';
import { RojelLogo } from './RojelArtwork';
import { useSiteContent } from '../context/SiteContentContext';
import { subscribeNewsletterApi } from '../lib/dataService';

export default function NewsletterSection({ onOpenConsultation }) {
  const { content } = useSiteContent();
  const { company } = content;

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    setBusy(true);
    try {
      await subscribeNewsletterApi({ name: name.trim(), email: email.trim() });
      setSubscribed(true);
      setName('');
      setEmail('');
    } catch (err) {
      setError(err.message || 'Could not complete subscription right now.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section id="brief" className="section section-bordered bg-cream">
      <div className="container">
        <div className="maker-grid">
          {/* Left: Newsletter Signup Form */}
          <form className="brief-form" onSubmit={handleSubmit}>
            <div>
              <span className="mono-tag" style={{ marginBottom: 14 }}>
                <span className="dot" /> ROJEL DISPATCH &amp; UPDATES
              </span>
              <h2 className="flex-head" style={{ marginBottom: 12 }}>
                Join our engineering
                <br />
                newsletter.
              </h2>
              <p className="lede" style={{ margin: 0 }}>
                Get official notifications on major construction completions, new engineering
                capabilities, and corporate updates from Rojel Nigeria Limited.
              </p>
            </div>

            <div className="neo-field">
              <label htmlFor="nl-name">Your Name (Optional)</label>
              <input
                id="nl-name"
                className="neo-input"
                type="text"
                placeholder="Engr. Chinedu Okafor"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="neo-field">
              <label htmlFor="nl-email">Email Address</label>
              <input
                id="nl-email"
                className="neo-input"
                type="email"
                required
                placeholder="name@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            {error && <div style={{ color: '#B91C1C', fontWeight: 700, fontSize: 13.5 }}>{error}</div>}

            {subscribed && (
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
                  gap: 10,
                }}
              >
                <CheckCircle2 size={18} />
                <span>You’re subscribed! Watch your inbox for Rojel Nigeria Limited updates.</span>
              </div>
            )}

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 4 }}>
              <button type="submit" className="btn btn-gold" disabled={busy}>
                <Send size={15} /> {busy ? 'Subscribing...' : 'Subscribe to Newsletter'}
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => onOpenConsultation?.()}
              >
                <Calendar size={15} /> Book Physical Consultation
              </button>
            </div>
          </form>

          {/* Right: Neo-Brutalist Dispatch Preview Card */}
          <div className="brief-preview-stage">
            <aside className="brief-preview-card" aria-label="Rojel newsletter dispatch overview">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                <RojelLogo dark compact />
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
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 800 }}>
                  <Bell size={14} /> WHAT YOU’LL RECEIVE
                </div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 800, lineHeight: 1.15 }}>
                  Direct Updates From Our Engineering Desk
                </div>
                <ul style={{ margin: '4px 0 0', paddingLeft: 18, fontSize: 14, lineHeight: 1.65 }}>
                  <li>Completed road, bridge &amp; institutional build showcases</li>
                  <li>New heavy equipment mobilization &amp; service announcements</li>
                  <li>Official Rojel Nigeria Limited corporate bulletins</li>
                </ul>
              </div>

              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                  paddingTop: 12,
                  borderTop: '2px dashed rgba(255,255,255,0.22)',
                  fontSize: 13.5,
                  color: '#E4E4E7',
                }}
              >
                <a
                  href={`tel:${company.primaryPhone}`}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontWeight: 700, color: '#FFFFFF' }}
                >
                  <Phone size={15} color="#F5C400" /> {company.primaryPhoneFormatted} ({company.primaryPhone})
                </a>
                <a
                  href={`mailto:${company.primaryEmail}`}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
                >
                  <Mail size={15} color="#F5C400" /> {company.primaryEmail}
                </a>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </section>
  );
}
