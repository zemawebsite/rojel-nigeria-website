import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Mail,
  Plus,
  RefreshCw,
  Send,
  ShieldCheck,
  Trash2,
  UserPlus,
} from 'lucide-react';
import {
  buildAdminWelcomeEmail,
  buildOtpEmail,
  buildQuoteClientEmail,
  buildQuoteTeamAlertEmail,
} from '../../cloudflare/emailTemplates';
import {
  createAdminApi,
  deleteAdminApi,
  fetchAdminsApi,
  fetchEmailLogsApi,
  sendTestEmailApi,
} from '../lib/dataService';

const TEMPLATE_OPTIONS = [
  { id: 'otp', label: '6-Digit Admin OTP (5-Min)' },
  { id: 'welcome_admin', label: 'New Admin Welcome Invite' },
  { id: 'quote_client', label: 'Client Quote Confirmation' },
  { id: 'quote_team', label: 'Rojel Team Quote Alert' },
];

function getTemplatePreview(templateId) {
  if (templateId === 'welcome_admin') {
    return buildAdminWelcomeEmail({
      name: 'Engr. Chuka Okafor',
      email: 'chuka@rojelnigeria.com',
      role: 'Project Administrator',
    });
  }
  if (templateId === 'quote_client') {
    return buildQuoteClientEmail({
      name: 'Engr. Emeka Nwosu',
      org: 'South-East Infrastructure Agency',
      discipline: 'Road & Bridge Construction',
      terrain: 'Onshore',
      hub: 'Enugu (HQ)',
      notes: 'Requesting turnkey technical proposal and mobilization schedule for dual-span concrete bridge.',
    });
  }
  if (templateId === 'quote_team') {
    return buildQuoteTeamAlertEmail({
      name: 'Engr. Emeka Nwosu',
      org: 'South-East Infrastructure Agency',
      contact: 'e.nwosu@infrastructure.ng • +234 803 555 0194',
      discipline: 'Road & Bridge Construction',
      terrain: 'Onshore',
      hub: 'Enugu (HQ)',
      notes: 'Requesting turnkey technical proposal and mobilization schedule for dual-span concrete bridge.',
    });
  }
  return buildOtpEmail({
    name: 'Engr. Chuka Okafor',
    otp: '482915',
    expiresMinutes: 5,
  });
}

export function AdminAccountsTab({ accessToken }) {
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    role: 'Administrator',
  });

  const loadAdmins = async () => {
    setLoading(true);
    setError('');
    try {
      const list = await fetchAdminsApi(accessToken);
      setAdmins(list);
    } catch (err) {
      setError(err.message || 'Could not load admin accounts.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdmins();
  }, [accessToken]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setSubmitting(true);
    try {
      const res = await createAdminApi(form, accessToken);
      setAdmins((prev) => [res.admin, ...prev]);
      setForm({ fullName: '', email: '', password: '', role: 'Administrator' });
      setNotice(
        res.emailStatus === 'sent'
          ? `Admin account created for ${res.admin.email} and branded welcome email sent!`
          : `Admin account created for ${res.admin.email}. They will receive a 6-digit OTP when signing in.`
      );
    } catch (err) {
      setError(err.message || 'Could not create admin account.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id, email) => {
    setError('');
    setNotice('');
    try {
      await deleteAdminApi(id, accessToken);
      setAdmins((prev) => prev.filter((a) => a.id !== id));
      setNotice(`Removed admin access for ${email}.`);
    } catch (err) {
      setError(err.message || 'Could not remove admin.');
    }
  };

  return (
    <>
      <form className="admin-card is-butter" onSubmit={handleCreate}>
        <h2 style={{ fontFamily: 'var(--font-display)', margin: 0, fontSize: 22 }}>
          <UserPlus size={20} style={{ verticalAlign: 'middle', marginRight: 8 }} />
          Add New Admin Account
        </h2>
        <p style={{ margin: 0, fontSize: 13.5, color: 'var(--muted)' }}>
          Every new administrator you add will sign in using their email, password, and a{' '}
          <strong>6-digit one-time verification code (valid for 5 minutes)</strong> sent to their
          email.
        </p>

        <div className="admin-form-grid">
          <div className="neo-field">
            <label htmlFor="na-name">Full Name</label>
            <input
              id="na-name"
              className="neo-input"
              placeholder="e.g., Engr. Chuka Okafor"
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              required
            />
          </div>
          <div className="neo-field">
            <label htmlFor="na-email">Admin Email Address</label>
            <input
              id="na-email"
              type="email"
              className="neo-input"
              placeholder="staff@rojelnigeria.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </div>
          <div className="neo-field">
            <label htmlFor="na-pass">Login Password (min 6 chars)</label>
            <div className="neo-password-wrap">
              <input
                id="na-pass"
                type={showNewPassword ? 'text' : 'password'}
                minLength={6}
                className="neo-input"
                placeholder="Set initial password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
              />
              <button
                type="button"
                className="neo-password-toggle"
                onClick={() => setShowNewPassword((v) => !v)}
                aria-label={showNewPassword ? 'Hide password' : 'Show password'}
                title={showNewPassword ? 'Hide password' : 'Show password'}
              >
                {showNewPassword ? <EyeOff size={18} strokeWidth={2.4} /> : <Eye size={18} strokeWidth={2.4} />}
              </button>
            </div>
          </div>
          <div className="neo-field">
            <label htmlFor="na-role">Role Title</label>
            <select
              id="na-role"
              className="neo-select"
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
            >
              <option value="Administrator">Administrator</option>
              <option value="Project Manager">Project Manager</option>
              <option value="Content Editor">Content Editor</option>
              <option value="Tender Desk Officer">Tender Desk Officer</option>
            </select>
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
          <button type="submit" className="btn btn-dark btn-sm" disabled={submitting}>
            <Plus size={14} /> {submitting ? 'Creating Account...' : 'Create Admin Account'}
          </button>
        </div>
      </form>

      <div className="admin-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
          <h3 style={{ fontFamily: 'var(--font-display)', margin: 0, fontSize: 20 }}>
            Authorized Admin Accounts ({admins.length})
          </h3>
          <button type="button" className="btn btn-sm" onClick={loadAdmins} disabled={loading}>
            <RefreshCw size={13} /> Refresh
          </button>
        </div>

        {loading ? (
          <p style={{ margin: 0, color: 'var(--muted)', fontSize: 14 }}>Loading accounts...</p>
        ) : (
          admins.map((a) => (
            <div key={a.id} className="admin-row-item" style={{ flexWrap: 'wrap', gap: 12 }}>
              <div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                  <span
                    className="mono-tag"
                    style={{
                      padding: '3px 8px',
                      fontSize: 10,
                      background: a.bypassOtp ? '#FFE7A5' : '#1E1E1E',
                      color: a.bypassOtp ? '#1E1E1E' : '#F5C400',
                    }}
                  >
                    <ShieldCheck size={11} />{' '}
                    {a.bypassOtp ? 'PRIMARY • OTP BYPASS' : '6-DIGIT OTP (5 MIN)'}
                  </span>
                  <span className="mono-tag is-paper" style={{ padding: '3px 8px', fontSize: 10 }}>
                    {a.role}
                  </span>
                </div>
                <div style={{ fontWeight: 800, fontSize: 16, marginTop: 6 }}>{a.fullName}</div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 12.5, color: 'var(--muted)' }}>
                  {a.email}
                </div>
              </div>
              {!a.isPrimary && (
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => handleDelete(a.id, a.email)}
                  aria-label={`Remove ${a.email}`}
                >
                  <Trash2 size={14} /> Remove
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </>
  );
}

export function EmailTemplatesTab({ accessToken }) {
  const [selectedTpl, setSelectedTpl] = useState('otp');
  const [testEmail, setTestEmail] = useState('');
  const [sending, setSending] = useState(false);
  const [sendMsg, setSendMsg] = useState('');
  const [sendErr, setSendErr] = useState('');
  const [logs, setLogs] = useState([]);
  const [emailConfigured, setEmailConfigured] = useState(false);

  const preview = getTemplatePreview(selectedTpl);

  const loadLogs = async () => {
    const res = await fetchEmailLogsApi(accessToken);
    setLogs(res.logs || []);
    setEmailConfigured(res.emailConfigured);
  };

  useEffect(() => {
    loadLogs();
  }, [accessToken]);

  const handleSendTest = async (e) => {
    e.preventDefault();
    setSendMsg('');
    setSendErr('');
    setSending(true);
    try {
      const res = await sendTestEmailApi({ to: testEmail, template: selectedTpl }, accessToken);
      setSendMsg(`Sent "${res.subject}" to ${testEmail}!`);
      loadLogs();
    } catch (err) {
      setSendErr(err.message || 'Could not send test email.');
      loadLogs();
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <form className="admin-card is-butter" onSubmit={handleSendTest}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <h2 style={{ fontFamily: 'var(--font-display)', margin: 0, fontSize: 22 }}>
            <Mail size={20} style={{ verticalAlign: 'middle', marginRight: 8 }} />
            Send Branded Test Email
          </h2>
          <span
            className="mono-tag"
            style={{
              background: emailConfigured ? '#10B981' : '#FFE7A5',
              color: emailConfigured ? '#FFFFFF' : '#1E1E1E',
            }}
          >
            {emailConfigured ? '● LIVE MAIL DELIVERY ACTIVE' : '○ MAIL SENDER PENDING KEY'}
          </span>
        </div>

        <div className="admin-form-grid">
          <div className="neo-field">
            <label htmlFor="te-to">Test Recipient Email</label>
            <input
              id="te-to"
              type="email"
              className="neo-input"
              placeholder="you@example.com"
              value={testEmail}
              onChange={(e) => setTestEmail(e.target.value)}
              required
            />
          </div>
          <div className="neo-field">
            <label htmlFor="te-tpl">Email Template</label>
            <select
              id="te-tpl"
              className="neo-select"
              value={selectedTpl}
              onChange={(e) => setSelectedTpl(e.target.value)}
            >
              {TEMPLATE_OPTIONS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {sendErr && <div style={{ color: '#B91C1C', fontWeight: 700, fontSize: 13 }}>{sendErr}</div>}
        {sendMsg && (
          <div style={{ color: '#047857', fontWeight: 700, fontSize: 13 }}>
            <CheckCircle2 size={14} style={{ verticalAlign: 'middle', marginRight: 6 }} />
            {sendMsg}
          </div>
        )}

        <div>
          <button type="submit" className="btn btn-dark btn-sm" disabled={sending}>
            <Send size={14} /> {sending ? 'Sending...' : 'Send Live Test Email'}
          </button>
        </div>
      </form>

      <div className="admin-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <h3 style={{ fontFamily: 'var(--font-display)', margin: 0, fontSize: 20 }}>
            <Eye size={18} style={{ verticalAlign: 'middle', marginRight: 6 }} />
            Branded Template Preview
          </h3>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {TEMPLATE_OPTIONS.map((t) => (
              <button
                key={t.id}
                type="button"
                className={`btn btn-sm ${selectedTpl === t.id ? 'btn-gold' : ''}`}
                onClick={() => setSelectedTpl(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--muted)' }}>
          SUBJECT: <strong style={{ color: 'var(--ink)' }}>{preview.subject}</strong>
        </div>
        <iframe
          title="Rojel Email Template Preview"
          srcDoc={preview.html}
          style={{
            width: '100%',
            height: 540,
            border: '3px solid #1E1E1E',
            borderRadius: 16,
            background: '#FFFBEF',
          }}
        />
      </div>

      <div className="admin-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ fontFamily: 'var(--font-display)', margin: 0, fontSize: 20 }}>
            Recent Email Delivery Log ({logs.length})
          </h3>
          <button type="button" className="btn btn-sm" onClick={loadLogs}>
            <RefreshCw size={13} /> Refresh
          </button>
        </div>
        {logs.length === 0 ? (
          <p style={{ margin: 0, fontSize: 14, color: 'var(--muted)' }}>
            No emails sent yet. Send a test email above or submit a project brief on the landing page.
          </p>
        ) : (
          logs.map((l) => (
            <div key={l.id} className="admin-row-item" style={{ flexWrap: 'wrap', gap: 10 }}>
              <div>
                <span
                  className="mono-tag"
                  style={{
                    padding: '3px 8px',
                    fontSize: 10,
                    background: l.status === 'sent' ? '#10B981' : '#FEE2E2',
                    color: l.status === 'sent' ? '#FFFFFF' : '#991B1B',
                    marginRight: 8,
                  }}
                >
                  {String(l.status).toUpperCase()}
                </span>
                <span className="mono-tag is-paper" style={{ padding: '3px 8px', fontSize: 10 }}>
                  {l.template}
                </span>
                <div style={{ fontWeight: 700, fontSize: 14.5, marginTop: 6 }}>{l.subject}</div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11.5, color: 'var(--muted)' }}>
                  To: {l.recipient} • {l.provider_info}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </>
  );
}
