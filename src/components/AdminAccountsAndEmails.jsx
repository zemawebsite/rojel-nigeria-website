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
          ? `Admin account created for ${res.admin.email}. The email has been sent!`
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
  const [logs, setLogs] = useState([]);
  const [loadingLogs, setLoadingLogs] = useState(true);

  const loadLogs = async () => {
    setLoadingLogs(true);
    try {
      const res = await fetchEmailLogsApi(accessToken);
      setLogs(res.logs || []);
    } finally {
      setLoadingLogs(false);
    }
  };

  useEffect(() => {
    loadLogs();
  }, [accessToken]);

  return (
    <div className="admin-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2 style={{ fontFamily: 'var(--font-display)', margin: 0, fontSize: 24 }}>
            <Mail size={20} style={{ verticalAlign: 'middle', marginRight: 8 }} />
            Sent Emails ({logs.length})
          </h2>
          <p style={{ margin: '4px 0 0', fontSize: 14, color: 'var(--muted)' }}>
            History of consultation replies, booking confirmations, status updates, and admin OTP emails sent from noreply@rojelnigeria.com.
          </p>
        </div>
        <button type="button" className="btn btn-sm" onClick={loadLogs} disabled={loadingLogs}>
          <RefreshCw size={13} /> {loadingLogs ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {loadingLogs && logs.length === 0 ? (
        <p style={{ margin: 0, fontSize: 14, color: 'var(--muted)' }}>Loading sent emails...</p>
      ) : logs.length === 0 ? (
        <p style={{ margin: 0, fontSize: 14, color: 'var(--muted)' }}>
          No emails sent yet. Consultation confirmations, direct replies, and admin login emails will appear here automatically.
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
              {l.created_at && (
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--muted)', marginLeft: 8 }}>
                  {new Date(l.created_at).toLocaleString()}
                </span>
              )}
              <div style={{ fontWeight: 700, fontSize: 14.5, marginTop: 6 }}>{l.subject}</div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11.5, color: 'var(--muted)' }}>
                To: {l.recipient}
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
