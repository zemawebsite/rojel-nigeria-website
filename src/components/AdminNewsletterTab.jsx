import React, { useEffect, useState } from 'react';
import { Bell, CheckCircle2, Eye, RefreshCw, Send, Trash2, Users } from 'lucide-react';
import { buildNewsletterBroadcastEmail } from '../../cloudflare/emailTemplates';
import {
  deleteNewsletterSubscriberApi,
  fetchNewsletterSubscribersApi,
  sendNewsletterBroadcastApi,
} from '../lib/dataService';

const READY_TEMPLATES = [
  {
    id: 'project',
    label: 'Project Completion',
    badge: 'PROJECT MILESTONE',
    headline: 'Major Engineering Milestone Completed by Rojel Nigeria Limited',
    message:
      'We are pleased to share our latest completed civil and structural engineering project. Our field team delivered full turnkey execution on schedule and to strict quality standards.\n\nVisit our Past Projects Gallery to inspect the full photo report and technical deliverables.',
    ctaLabel: 'Explore Past Projects',
    ctaUrl: 'https://zemawebsite.github.io/rojel-nigeria-website/projects',
  },
  {
    id: 'corporate',
    label: 'Corporate & Tender Update',
    badge: 'CORPORATE UPDATE',
    headline: 'Rojel Nigeria Limited — Q4 Engineering & Mobilization Dispatch',
    message:
      'Our Enugu Head Office, Port Harcourt, and Abuja regional hubs are actively mobilizing for new road construction, institutional building, oilfield drilling pad, and structural steel EPC contracts across Nigeria.\n\nBook a physical consultation with our engineering desk to discuss your upcoming project.',
    ctaLabel: 'Visit Rojel Website',
    ctaUrl: 'https://zemawebsite.github.io/rojel-nigeria-website/',
  },
  {
    id: 'bulletin',
    label: 'HSE & Fleet Bulletin',
    badge: 'ENGINEERING BULLETIN',
    headline: 'Expanded Heavy Equipment Fleet & Zero-Incident HSE Operations',
    message:
      'Rojel Nigeria Limited continues to invest in modern earthmoving plant, marine piling equipment, and rigorous zero-incident HSE protocols across every onshore, swamp, and offshore site.',
    ctaLabel: 'View 17 Competences',
    ctaUrl: 'https://zemawebsite.github.io/rojel-nigeria-website/#competences',
  },
  {
    id: 'custom',
    label: 'Blank Custom Message',
    badge: 'NEWSLETTER',
    headline: '',
    message: '',
    ctaLabel: 'Visit Rojel Website',
    ctaUrl: 'https://zemawebsite.github.io/rojel-nigeria-website/',
  },
];

export default function AdminNewsletterTab({ accessToken }) {
  const [subscribers, setSubscribers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [badge, setBadge] = useState(READY_TEMPLATES[0].badge);
  const [headline, setHeadline] = useState(READY_TEMPLATES[0].headline);
  const [message, setMessage] = useState(READY_TEMPLATES[0].message);
  const [ctaLabel, setCtaLabel] = useState(READY_TEMPLATES[0].ctaLabel);
  const [ctaUrl, setCtaUrl] = useState(READY_TEMPLATES[0].ctaUrl);
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const loadSubscribers = async () => {
    setLoading(true);
    try {
      const list = await fetchNewsletterSubscribersApi(accessToken);
      setSubscribers(list);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSubscribers();
  }, [accessToken]);

  const applyTemplate = (tpl) => {
    setBadge(tpl.badge);
    setHeadline(tpl.headline);
    setMessage(tpl.message);
    setCtaLabel(tpl.ctaLabel);
    setCtaUrl(tpl.ctaUrl);
  };

  const handleBroadcast = async (e) => {
    e.preventDefault();
    setNotice('');
    setError('');
    if (!headline.trim() || !message.trim()) {
      setError('Please enter both a headline/subject and message.');
      return;
    }
    setSending(true);
    try {
      const res = await sendNewsletterBroadcastApi(
        {
          badge: badge.trim() || 'NEWSLETTER',
          headline: headline.trim(),
          message: message.trim(),
          ctaLabel: ctaLabel.trim(),
          ctaUrl: ctaUrl.trim(),
        },
        accessToken
      );
      setNotice(
        `Broadcast processed for ${res.total} subscriber(s): ${res.sent} sent${res.failed ? `, ${res.failed} failed${res.lastError ? ` (${res.lastError})` : ''}` : ''}.`
      );
    } catch (err) {
      setError(err.message || 'Could not push newsletter broadcast.');
    } finally {
      setSending(false);
    }
  };

  const handleDeleteSub = async (id) => {
    try {
      await deleteNewsletterSubscriberApi(id, accessToken);
      setSubscribers((prev) => prev.filter((s) => s.id !== id));
    } catch {
      // ignore
    }
  };

  const preview = buildNewsletterBroadcastEmail({
    badge: badge || 'NEWSLETTER',
    headline: headline || 'Your Newsletter Subject',
    message: message || 'Type your notification or announcement message above...',
    ctaLabel,
    ctaUrl,
  });

  return (
    <>
      <form className="admin-card is-butter" onSubmit={handleBroadcast}>
        <h2 style={{ fontFamily: 'var(--font-display)', margin: 0, fontSize: 22 }}>
          <Bell size={20} style={{ verticalAlign: 'middle', marginRight: 8 }} />
          Compose &amp; Push Newsletter Notification
        </h2>
        <p style={{ margin: 0, fontSize: 13.5, color: 'var(--muted)' }}>
          Pick a ready-made template below or write your own announcement, then push it straight to
          all <strong>{subscribers.length}</strong> newsletter subscriber(s).
        </p>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {READY_TEMPLATES.map((t) => (
            <button
              key={t.id}
              type="button"
              className="btn btn-sm"
              onClick={() => applyTemplate(t)}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="admin-form-grid">
          <div className="neo-field">
            <label htmlFor="nl-b-head">Email Subject &amp; Headline</label>
            <input
              id="nl-b-head"
              className="neo-input"
              placeholder="e.g., New Road Project Completed in Enugu"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              required
            />
          </div>
          <div className="neo-field">
            <label htmlFor="nl-b-badge">Top Header Badge</label>
            <input
              id="nl-b-badge"
              className="neo-input"
              value={badge}
              onChange={(e) => setBadge(e.target.value)}
            />
          </div>
        </div>

        <div className="neo-field">
          <label htmlFor="nl-b-msg">Notification / Newsletter Message</label>
          <textarea
            id="nl-b-msg"
            rows={5}
            className="neo-textarea"
            placeholder="Write your update for subscribers..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            required
          />
        </div>

        <div className="admin-form-grid">
          <div className="neo-field">
            <label htmlFor="nl-b-cta">Button Label (Optional)</label>
            <input
              id="nl-b-cta"
              className="neo-input"
              value={ctaLabel}
              onChange={(e) => setCtaLabel(e.target.value)}
            />
          </div>
          <div className="neo-field">
            <label htmlFor="nl-b-url">Button Link URL (Optional)</label>
            <input
              id="nl-b-url"
              className="neo-input"
              value={ctaUrl}
              onChange={(e) => setCtaUrl(e.target.value)}
            />
          </div>
        </div>

        {error && <div style={{ color: '#B91C1C', fontWeight: 700, fontSize: 13 }}>{error}</div>}
        {notice && (
          <div style={{ color: '#047857', fontWeight: 700, fontSize: 13 }}>
            <CheckCircle2 size={14} style={{ verticalAlign: 'middle', marginRight: 6 }} />
            {notice}
          </div>
        )}

        <div>
          <button type="submit" className="btn btn-dark btn-sm" disabled={sending || subscribers.length === 0}>
            <Send size={14} />{' '}
            {sending
              ? 'Sending Broadcast...'
              : `Push Notification to ${subscribers.length} Subscriber(s)`}
          </button>
        </div>
      </form>

      <div className="admin-card">
        <h3 style={{ fontFamily: 'var(--font-display)', margin: 0, fontSize: 20 }}>
          <Eye size={18} style={{ verticalAlign: 'middle', marginRight: 6 }} />
          Live Newsletter Email Preview
        </h3>
        <iframe
          title="Rojel Newsletter Preview"
          srcDoc={preview.html}
          style={{
            width: '100%',
            height: 480,
            border: '3px solid #1E1E1E',
            borderRadius: 16,
            background: '#FFFBEF',
          }}
        />
      </div>

      <div className="admin-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
          <h3 style={{ fontFamily: 'var(--font-display)', margin: 0, fontSize: 20 }}>
            <Users size={18} style={{ verticalAlign: 'middle', marginRight: 6 }} />
            Newsletter Subscribers ({subscribers.length})
          </h3>
          <button type="button" className="btn btn-sm" onClick={loadSubscribers} disabled={loading}>
            <RefreshCw size={13} /> Refresh
          </button>
        </div>

        {loading ? (
          <p style={{ margin: 0, fontSize: 14, color: 'var(--muted)' }}>Loading subscribers...</p>
        ) : subscribers.length === 0 ? (
          <p style={{ margin: 0, fontSize: 14, color: 'var(--muted)' }}>
            No subscribers yet. Visitors who subscribe in the Newsletter section on the main
            website will appear here automatically.
          </p>
        ) : (
          subscribers.map((s) => (
            <div key={s.id} className="admin-row-item" style={{ flexWrap: 'wrap', gap: 10 }}>
              <div>
                <div style={{ fontWeight: 800, fontSize: 15 }}>{s.email}</div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11.5, color: 'var(--muted)' }}>
                  {s.name ? `${s.name} • ` : ''}Subscribed {String(s.subscribed_at || '').slice(0, 10)}
                </div>
              </div>
              <button type="button" className="btn btn-sm" onClick={() => handleDeleteSub(s.id)} aria-label={`Remove ${s.email}`}>
                <Trash2 size={14} />
              </button>
            </div>
          ))
        )}
      </div>
    </>
  );
}
