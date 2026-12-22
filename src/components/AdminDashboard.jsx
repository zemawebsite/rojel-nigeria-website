import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Bell,
  Building2,
  CheckCircle2,
  Cloud,
  Database,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FolderKanban,
  HelpCircle,
  Images,
  Inbox,
  KeyRound,
  LayoutDashboard,
  ListChecks,
  Lock,
  LogOut,
  Mail,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  Send,
  ShieldCheck,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import { uploadProjectImage } from '../lib/dataService';
import { RojelLogo } from './RojelArtwork';
import SiteTour from './SiteTour';
import { AdminAccountsTab, EmailTemplatesTab } from './AdminAccountsAndEmails';
import AdminGalleryTab from './AdminGalleryTab';
import AdminPwaControls from './AdminPwaControls';

const ADMIN_TOUR_STEPS = [
  {
    id: 'admin-overview',
    tab: 'overview',
    selector: '[data-tour="admin-tab-overview"]',
    title: 'Welcome to Rojel Admin Portal',
    description:
      'Monitor your live counts of competences, portfolio projects, regional offices, and incoming client consultations from one control center.',
  },
  {
    id: 'admin-company',
    tab: 'company',
    selector: '[data-tour="admin-tab-company"]',
    title: 'Edit Company & Hero Content',
    description:
      'Update the hero headline, subtitle, marquee banners, primary phone number, email address, and head office details anytime.',
  },
  {
    id: 'admin-projects',
    tab: 'projects',
    selector: '[data-tour="admin-tab-projects"]',
    title: 'Manage Projects Showcase & Photos',
    description:
      'Edit any project card’s write-up, upload new site photos directly from your device, change the section intro, or publish brand-new projects.',
  },
  {
    id: 'admin-competences',
    tab: 'competences',
    selector: '[data-tour="admin-tab-competences"]',
    title: 'Update 17 Competences',
    description:
      'Add new engineering competences or manage existing items in the live technical schedule.',
  },
  {
    id: 'admin-inquiries',
    tab: 'inquiries',
    selector: '[data-tour="admin-tab-inquiries"]',
    title: 'Consultations',
    description:
      'Every physical consultation and appointment booked on the public website lands here automatically so your team can review requests and update their status.',
  },
];

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'company', label: 'Company & Hero', icon: Building2 },
  { id: 'competences', label: '17 Competences', icon: ListChecks },
  { id: 'projects', label: 'Projects Showcase', icon: FolderKanban },
  { id: 'gallery', label: 'Past Projects Gallery', icon: Images },
  { id: 'people', label: 'Leadership & Offices', icon: Users },
  { id: 'faqs', label: 'Technical FAQs', icon: HelpCircle },
  { id: 'inquiries', label: 'Consultations', icon: Inbox },
  { id: 'admins', label: 'Admin Accounts', icon: ShieldCheck },
  { id: 'emails', label: 'Sent Emails', icon: Mail },
];

export default function AdminDashboard({ onExitAdmin }) {
  const {
    content,
    inquiries,
    syncMessage,
    adminUser,
    backendStatus,
    persistContent,
    setInquiryStatus,
    removeInquiry,
    replyToInquiry,
    loginAdmin,
    verifyOtp,
    resendOtp,
    logoutAdmin,
    resetToDefaults,
  } = useSiteContent();

  const [replyOpenId, setReplyOpenId] = useState(null);
  const [replyDrafts, setReplyDrafts] = useState({});
  const [replyBusyId, setReplyBusyId] = useState(null);
  const [replyNotice, setReplyNotice] = useState({});
  const [deleteBusyId, setDeleteBusyId] = useState(null);

  const [activeTab, setActiveTab] = useState('overview');
  const [loginEmail, setLoginEmail] = useState('admin@rojelnigeria.com');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loginBusy, setLoginBusy] = useState(false);

  // 2-step 6-digit OTP state (for all non-bypass admins)
  const [otpPendingEmail, setOtpPendingEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpNotice, setOtpNotice] = useState('');
  const [otpSecondsLeft, setOtpSecondsLeft] = useState(0);

  // Register Admin-only PWA manifest + Service Worker immediately (even on /admin login screen!)
  useEffect(() => {
    const base = import.meta.env.BASE_URL || '/';
    let linkEl = document.querySelector('link[rel="manifest"]');
    const createdManifest = !linkEl;
    if (!linkEl) {
      linkEl = document.createElement('link');
      linkEl.rel = 'manifest';
      document.head.appendChild(linkEl);
    }
    linkEl.href = `${base}admin-manifest.json`;

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register(`${base}admin-sw.js`, { scope: base }).catch(() => {});
    }

    return () => {
      if (createdManifest && linkEl && linkEl.parentNode) {
        linkEl.parentNode.removeChild(linkEl);
      }
    };
  }, []);

  useEffect(() => {
    if (!otpPendingEmail || otpSecondsLeft <= 0) return;
    const t = setInterval(() => {
      setOtpSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(t);
  }, [otpPendingEmail, otpSecondsLeft]);

  // Local draft forms for Company & Hero
  const [companyDraft, setCompanyDraft] = useState(content.company);
  const [marqueeDarkText, setMarqueeDarkText] = useState(content.marqueeDark.join(' | '));
  const [marqueeGoldText, setMarqueeGoldText] = useState(content.marqueeGold.join(' | '));

  // Section heading & intro draft for "Built for high-stakes sites."
  const [reelSectionDraft, setReelSectionDraft] = useState({
    heading: content.reelSection?.heading || 'Built for high-stakes sites.',
    subtitle:
      content.reelSection?.subtitle ||
      'Scroll through Rojel Nigeria Limited’s completed roads, institutional buildings, and heavy equipment facilities. Click any card to view the full uncropped photo & specs.',
  });

  // Inline editor state for existing projects
  const [editingProjId, setEditingProjId] = useState(null);
  const [editProjDraft, setEditProjDraft] = useState(null);
  const [uploadingTarget, setUploadingTarget] = useState('');

  // New Competence form
  const [newCompText, setNewCompText] = useState('');
  const [newCompCat, setNewCompCat] = useState('civil');

  // New Project form
  const [newProj, setNewProj] = useState({
    title: '',
    tag: 'CIVIL & TRANSPORT',
    terrain: 'Onshore Corridor',
    specs: '',
    cadType: 'bridge',
    imageUrl: '',
    frameColor: '#F5C400',
  });

  // New Office form + inline edit state
  const [newOffice, setNewOffice] = useState({
    city: '',
    tag: 'REGIONAL BRANCH',
    address: '',
    phone: '',
    cardTheme: 'black',
  });
  const [editingOfficeId, setEditingOfficeId] = useState(null);
  const [editOfficeDraft, setEditOfficeDraft] = useState(null);

  // New FAQ form + inline edit state
  const [newFaq, setNewFaq] = useState({ q: '', a: '' });
  const [editingFaqIdx, setEditingFaqIdx] = useState(null);
  const [editFaqDraft, setEditFaqDraft] = useState(null);

  const newInquiryCount = inquiries.filter((i) => i.status === 'New').length;

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoginError('');
    setOtpNotice('');
    setLoginBusy(true);
    try {
      const res = await loginAdmin(loginEmail, loginPassword);
      if (res?.requiresOtp) {
        setOtpPendingEmail(res.email || loginEmail);
        setOtpCode('');
        setOtpSecondsLeft(res.expiresInSeconds || 300);
        setOtpNotice(
          res.message ||
            `A 6-digit verification code has been sent to ${res.email || loginEmail}. It expires in 5 minutes.`
        );
      }
    } catch (err) {
      setLoginError(err.message || 'Sign-in failed');
    } finally {
      setLoginBusy(false);
    }
  };

  const handleOtpSubmit = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoginBusy(true);
    try {
      await verifyOtp(otpPendingEmail, otpCode);
      setOtpPendingEmail('');
      setOtpCode('');
    } catch (err) {
      setLoginError(err.message || 'Verification failed');
    } finally {
      setLoginBusy(false);
    }
  };

  const handleResendOtp = async () => {
    setLoginError('');
    setOtpNotice('');
    setLoginBusy(true);
    try {
      const res = await resendOtp(otpPendingEmail);
      setOtpSecondsLeft(res.expiresInSeconds || 300);
      setOtpNotice(res.message || `A fresh 6-digit code was sent to ${otpPendingEmail}.`);
    } catch (err) {
      setLoginError(err.message || 'Could not resend code');
    } finally {
      setLoginBusy(false);
    }
  };

  if (!adminUser) {
    if (otpPendingEmail) {
      const mins = String(Math.floor(otpSecondsLeft / 60)).padStart(2, '0');
      const secs = String(otpSecondsLeft % 60).padStart(2, '0');
      return (
        <div className="admin-login-page">
          <form className="admin-login-box" onSubmit={handleOtpSubmit}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <RojelLogo compact />
              <span className="mono-tag">6-DIGIT OTP</span>
            </div>

            <div>
              <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 800, margin: '0 0 6px' }}>
                Verify Your Sign-In
              </h1>
              <p style={{ margin: 0, fontSize: 14, color: 'var(--muted)' }}>
                Enter the 6-digit verification code sent to <strong>{otpPendingEmail}</strong>.
              </p>
            </div>

            <div
              style={{
                background: '#FFE7A5',
                border: '2.5px solid #1E1E1E',
                borderRadius: 12,
                padding: '10px 14px',
                fontFamily: 'var(--font-mono)',
                fontSize: 11.5,
                fontWeight: 700,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <span>CODE VALIDITY</span>
              <span style={{ color: otpSecondsLeft > 0 ? '#1E1E1E' : '#B91C1C' }}>
                {otpSecondsLeft > 0 ? `EXPIRES IN ${mins}:${secs}` : 'EXPIRED — RESEND CODE'}
              </span>
            </div>

            <div className="neo-field">
              <label htmlFor="admin-otp">6-Digit One-Time Code</label>
              <input
                id="admin-otp"
                className="neo-input"
                type="text"
                inputMode="numeric"
                pattern="[0-9]{6}"
                maxLength={6}
                placeholder="e.g., 482915"
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: 22,
                  fontWeight: 800,
                  letterSpacing: '0.28em',
                  textAlign: 'center',
                }}
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                required
                autoFocus
              />
            </div>

            {otpNotice && (
              <div style={{ color: '#047857', fontWeight: 700, fontSize: 13 }}>{otpNotice}</div>
            )}
            {loginError && (
              <div style={{ color: '#B91C1C', fontWeight: 700, fontSize: 13 }}>{loginError}</div>
            )}

            <button type="submit" className="btn btn-gold" disabled={loginBusy || otpCode.length !== 6}>
              <KeyRound size={15} /> {loginBusy ? 'Verifying...' : 'Verify & Open Dashboard'}
            </button>

            <button
              type="button"
              className="btn btn-sm"
              onClick={handleResendOtp}
              disabled={loginBusy}
            >
              Resend 6-Digit Code
            </button>

            <button
              type="button"
              className="btn btn-sm"
              onClick={() => {
                setOtpPendingEmail('');
                setOtpCode('');
                setLoginError('');
              }}
            >
              <ArrowLeft size={14} /> Use a Different Account
            </button>
          </form>
        </div>
      );
    }

    return (
      <div className="admin-login-page">
        <form className="admin-login-box" onSubmit={handleLoginSubmit}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <RojelLogo compact />
            <span className="mono-tag">ADMIN</span>
          </div>

          <div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 30, fontWeight: 800, margin: '0 0 6px' }}>
              Rojel Admin Portal
            </h1>
            <p style={{ margin: 0, fontSize: 14, color: 'var(--muted)' }}>
              Sign in to edit site content, manage projects &amp; competences, and review incoming
              consultations.
            </p>
          </div>

          <div className="neo-field">
            <label htmlFor="admin-email">Admin Email</label>
            <input
              id="admin-email"
              className="neo-input"
              type="email"
              required
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
            />
          </div>

          <div className="neo-field">
            <label htmlFor="admin-pass">Password</label>
            <div className="neo-password-wrap">
              <input
                id="admin-pass"
                className="neo-input"
                type={showLoginPassword ? 'text' : 'password'}
                required={backendStatus.supabaseConfigured}
                placeholder="Enter admin password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
              />
              <button
                type="button"
                className="neo-password-toggle"
                onClick={() => setShowLoginPassword((v) => !v)}
                aria-label={showLoginPassword ? 'Hide password' : 'Show password'}
                title={showLoginPassword ? 'Hide password' : 'Show password'}
              >
                {showLoginPassword ? <EyeOff size={18} strokeWidth={2.4} /> : <Eye size={18} strokeWidth={2.4} />}
              </button>
            </div>
          </div>

          {loginError && (
            <div style={{ color: '#B91C1C', fontWeight: 700, fontSize: 13 }}>{loginError}</div>
          )}

          <button type="submit" className="btn btn-gold" disabled={loginBusy}>
            <Lock size={15} /> {loginBusy ? 'Checking Credentials...' : 'Sign In to Admin Dashboard'}
          </button>

          <a
            href={import.meta.env.BASE_URL || '/'}
            target="_blank"
            rel="noopener noreferrer"
            className="btn"
          >
            <ExternalLink size={15} /> Open Public Website
          </a>
        </form>
      </div>
    );
  }

  /* ---------------- CRUD HANDLERS ---------------- */
  const handleSaveCompany = async (e) => {
    e.preventDefault();
    const darkArr = marqueeDarkText
      .split('|')
      .map((s) => s.trim())
      .filter(Boolean);
    const goldArr = marqueeGoldText
      .split('|')
      .map((s) => s.trim())
      .filter(Boolean);

    await persistContent((prev) => ({
      ...prev,
      company: { ...prev.company, ...companyDraft },
      marqueeDark: darkArr.length ? darkArr : prev.marqueeDark,
      marqueeGold: goldArr.length ? goldArr : prev.marqueeGold,
    }));
  };

  const handleAddCompetence = async (e) => {
    e.preventDefault();
    if (!newCompText.trim()) return;
    await persistContent((prev) => {
      const nextNum = String(prev.competences.length + 1).padStart(2, '0');
      return {
        ...prev,
        competences: [
          ...prev.competences,
          { num: nextNum, text: newCompText.trim(), category: newCompCat },
        ],
      };
    });
    setNewCompText('');
  };

  const handleDeleteCompetence = async (num) => {
    await persistContent((prev) => {
      const filtered = prev.competences
        .filter((c) => c.num !== num)
        .map((c, idx) => ({ ...c, num: String(idx + 1).padStart(2, '0') }));
      return { ...prev, competences: filtered };
    });
  };

  const handleAddProject = async (e) => {
    e.preventDefault();
    if (!newProj.title.trim()) return;
    await persistContent((prev) => ({
      ...prev,
      projects: [
        {
          id: `proj-${Date.now()}`,
          type: 'card',
          tilt: prev.projects.length % 2 === 0 ? -1.4 : 1.4,
          frameColor: newProj.frameColor,
          cadType: newProj.cadType,
          imageUrl: newProj.imageUrl.trim() || undefined,
          tag: newProj.tag.trim() || 'ENGINEERING',
          title: newProj.title.trim(),
          terrain: newProj.terrain.trim() || 'Onshore',
          specs: newProj.specs.trim() || 'Turnkey civil and engineering construction delivery.',
        },
        ...prev.projects,
      ],
    }));
    setNewProj({
      title: '',
      tag: 'CIVIL & TRANSPORT',
      terrain: 'Onshore Corridor',
      specs: '',
      cadType: 'bridge',
      imageUrl: '',
      frameColor: '#F5C400',
    });
  };

  const handleSaveReelSection = async (e) => {
    e.preventDefault();
    await persistContent((prev) => ({
      ...prev,
      reelSection: {
        heading: reelSectionDraft.heading.trim() || 'Built for high-stakes sites.',
        subtitle: reelSectionDraft.subtitle.trim(),
      },
    }));
  };

  const handleUploadImage = async (file, target) => {
    if (!file) return;
    setUploadingTarget(target);
    try {
      const publicUrl = await uploadProjectImage(file);
      if (target === 'new') {
        setNewProj((prev) => ({ ...prev, imageUrl: publicUrl }));
      } else if (target === 'edit') {
        setEditProjDraft((prev) => (prev ? { ...prev, imageUrl: publicUrl } : prev));
      }
    } finally {
      setUploadingTarget('');
    }
  };

  const handleStartEditProject = (proj) => {
    setEditingProjId(proj.id);
    setEditProjDraft({
      id: proj.id,
      title: proj.title || '',
      tag: proj.tag || '',
      terrain: proj.terrain || '',
      specs: proj.specs || '',
      imageUrl: proj.imageUrl || '',
      cadType: proj.cadType || 'bridge',
      frameColor: proj.frameColor || '#F5C400',
    });
  };

  const handleSaveEditProject = async (e) => {
    e.preventDefault();
    if (!editProjDraft || !editProjDraft.title.trim()) return;
    await persistContent((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === editProjDraft.id
          ? {
              ...p,
              title: editProjDraft.title.trim(),
              tag: editProjDraft.tag.trim() || p.tag,
              terrain: editProjDraft.terrain.trim() || p.terrain,
              specs: editProjDraft.specs.trim(),
              imageUrl: editProjDraft.imageUrl.trim() || undefined,
              cadType: editProjDraft.cadType,
              frameColor: editProjDraft.frameColor,
            }
          : p
      ),
    }));
    setEditingProjId(null);
    setEditProjDraft(null);
  };

  const handleDeleteProject = async (id) => {
    if (editingProjId === id) {
      setEditingProjId(null);
      setEditProjDraft(null);
    }
    await persistContent((prev) => ({
      ...prev,
      projects: prev.projects.filter((p) => p.id !== id),
    }));
  };

  const handleAddOffice = async (e) => {
    e.preventDefault();
    if (!newOffice.city.trim() || !newOffice.address.trim()) return;
    await persistContent((prev) => ({
      ...prev,
      offices: [
        ...prev.offices,
        {
          id: `off-${Date.now()}`,
          featured: false,
          cardTheme: newOffice.cardTheme || 'white',
          tag: newOffice.tag.trim() || 'REGIONAL OFFICE',
          city: newOffice.city.trim(),
          address: newOffice.address.trim(),
          phones: newOffice.phone ? [newOffice.phone.trim()] : [prev.company.primaryPhone],
          primaryTel: (newOffice.phone || prev.company.primaryPhone).replace(/[^+\d]/g, ''),
          mapsUrl: `https://maps.google.com/?q=${encodeURIComponent(newOffice.address.trim())}`,
        },
      ],
    }));
    setNewOffice({ city: '', tag: 'REGIONAL BRANCH', address: '', phone: '', cardTheme: 'black' });
  };

  const handleStartEditOffice = (office) => {
    setEditingOfficeId(office.id);
    setEditOfficeDraft({
      id: office.id,
      featured: Boolean(office.featured),
      city: office.city || '',
      tag: office.tag || '',
      address: office.address || '',
      phonesText: (office.phones || []).join(', '),
      cardTheme: office.cardTheme || 'white',
    });
  };

  const handleSaveEditOffice = async (e) => {
    e.preventDefault();
    if (!editOfficeDraft || !editOfficeDraft.city.trim()) return;
    const phonesArr = editOfficeDraft.phonesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    await persistContent((prev) => ({
      ...prev,
      offices: prev.offices.map((o) =>
        o.id === editOfficeDraft.id
          ? {
              ...o,
              city: editOfficeDraft.city.trim(),
              tag: editOfficeDraft.tag.trim() || o.tag,
              address: editOfficeDraft.address.trim() || o.address,
              phones: phonesArr.length ? phonesArr : o.phones,
              primaryTel: (phonesArr[0] || o.primaryTel || '').replace(/[^+\d]/g, ''),
              mapsUrl: `https://maps.google.com/?q=${encodeURIComponent(editOfficeDraft.address.trim() || o.address)}`,
              cardTheme: o.featured ? undefined : editOfficeDraft.cardTheme,
            }
          : o
      ),
    }));
    setEditingOfficeId(null);
    setEditOfficeDraft(null);
  };

  const handleDeleteOffice = async (id) => {
    if (editingOfficeId === id) {
      setEditingOfficeId(null);
      setEditOfficeDraft(null);
    }
    await persistContent((prev) => ({
      ...prev,
      offices: prev.offices.filter((o) => o.id !== id),
    }));
  };

  const handleAddFaq = async (e) => {
    e.preventDefault();
    if (!newFaq.q.trim() || !newFaq.a.trim()) return;
    await persistContent((prev) => ({
      ...prev,
      faqs: [...prev.faqs, { q: newFaq.q.trim(), a: newFaq.a.trim() }],
    }));
    setNewFaq({ q: '', a: '' });
  };

  const handleStartEditFaq = (idx, faq) => {
    setEditingFaqIdx(idx);
    setEditFaqDraft({ q: faq.q, a: faq.a });
  };

  const handleSaveEditFaq = async (e) => {
    e.preventDefault();
    if (editingFaqIdx === null || !editFaqDraft?.q.trim() || !editFaqDraft?.a.trim()) return;
    await persistContent((prev) => ({
      ...prev,
      faqs: prev.faqs.map((f, i) =>
        i === editingFaqIdx ? { q: editFaqDraft.q.trim(), a: editFaqDraft.a.trim() } : f
      ),
    }));
    setEditingFaqIdx(null);
    setEditFaqDraft(null);
  };

  const handleMoveFaq = async (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= content.faqs.length) return;
    setEditingFaqIdx(null);
    setEditFaqDraft(null);
    await persistContent((prev) => {
      const next = [...prev.faqs];
      const [moved] = next.splice(idx, 1);
      next.splice(target, 0, moved);
      return { ...prev, faqs: next };
    });
  };

  const handleDeleteFaq = async (idx) => {
    if (editingFaqIdx === idx) {
      setEditingFaqIdx(null);
      setEditFaqDraft(null);
    }
    await persistContent((prev) => ({
      ...prev,
      faqs: prev.faqs.filter((_, i) => i !== idx),
    }));
  };

  const toggleFlag = async (key) => {
    await persistContent((prev) => ({
      ...prev,
      featureFlags: {
        ...prev.featureFlags,
        [key]: !prev.featureFlags?.[key],
      },
    }));
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify({ content, inquiries }, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rojel-cms-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="admin-shell">
      {/* Left Carbon Sidebar (Desktop) / Sticky Top Header + Horizontal Tabs (Mobile) */}
      <aside className="admin-sidebar">
        <div className="admin-brand-row">
          <RojelLogo dark compact />
          <div className="admin-mobile-quick-actions">
            <a
              href={import.meta.env.BASE_URL || '/'}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-gold btn-sm"
              title="Open Public Website in Browser"
            >
              <ExternalLink size={13} /> Site
            </a>
            <button type="button" className="btn btn-sm" onClick={logoutAdmin} title="Sign Out" aria-label="Sign Out">
              <LogOut size={13} />
            </button>
          </div>
        </div>

        <nav className="admin-nav" aria-label="Admin sections">
          {TABS.map((t) => {
            const Icon = t.icon;
            const badge =
              t.id === 'inquiries' && newInquiryCount > 0
                ? newInquiryCount
                : t.id === 'competences'
                  ? content.competences.length
                  : t.id === 'projects'
                    ? content.projects.length
                    : t.id === 'gallery'
                      ? (content.gallery || []).length
                      : null;
            return (
              <button
                key={t.id}
                type="button"
                data-tour={`admin-tab-${t.id}`}
                className={`admin-nav-btn ${activeTab === t.id ? 'is-active' : ''}`}
                onClick={(e) => {
                  setActiveTab(t.id);
                  e.currentTarget.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  <Icon size={15} />
                  {t.label}
                </span>
                {badge !== null && <span className="admin-count-pill">{badge}</span>}
              </button>
            );
          })}
        </nav>

        <div className="admin-sidebar-actions">
          <a
            href={import.meta.env.BASE_URL || '/'}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-gold btn-sm"
          >
            <ExternalLink size={14} /> View Live Site
          </a>
        </div>
      </aside>

      {/* Right Main Area */}
      <div className="admin-main">
        <header className="admin-topbar">
          <div style={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <strong style={{ fontFamily: 'var(--font-display)', fontSize: 20, lineHeight: 1.2 }}>
              {(() => {
                const hr = new Date().getHours();
                const greet = hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';
                const rawName = (adminUser.fullName || '').trim();
                const displayName =
                  rawName && rawName.toLowerCase() !== 'administrator'
                    ? rawName
                    : (adminUser.email || 'Admin').split('@')[0];
                return `${greet}, ${displayName}`;
              })()}
            </strong>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              {TABS.find((t) => t.id === activeTab)?.label}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            {syncMessage && (
              <span className="admin-toast">
                <CheckCircle2 size={14} /> {syncMessage}
              </span>
            )}
            <button type="button" className="btn btn-sm" onClick={logoutAdmin} title="Sign Out">
              <LogOut size={14} /> Sign Out
            </button>
          </div>
        </header>

        <main className="admin-content">
          {/* ---------------- 1. OVERVIEW ---------------- */}
          {activeTab === 'overview' && (
            <>
              <AdminPwaControls accessToken={adminUser.accessToken} />

              <div className="admin-kpi-grid">
                <div className="stat-tile">
                  <div className="stat-bar" />
                  <div className="stat-val">{content.competences.length}</div>
                  <div className="stat-lbl">CORE COMPETENCES</div>
                </div>
                <div className="stat-tile">
                  <div className="stat-bar" />
                  <div className="stat-val">{content.projects.length}</div>
                  <div className="stat-lbl">PORTFOLIO PROJECTS</div>
                </div>
                <div className="stat-tile">
                  <div className="stat-bar" />
                  <div className="stat-val">{inquiries.length}</div>
                  <div className="stat-lbl">PROJECT INQUIRIES ({newInquiryCount} NEW)</div>
                </div>
                <div className="stat-tile">
                  <div className="stat-bar" />
                  <div className="stat-val">{content.offices.length}</div>
                  <div className="stat-lbl">REGIONAL OFFICES</div>
                </div>
              </div>

              <div className="admin-card is-butter">
                <h2 style={{ fontFamily: 'var(--font-display)', margin: 0, fontSize: 24 }}>
                  Live Site Control Center
                </h2>
                <p style={{ margin: 0, fontSize: 14.5 }}>
                  Every change you make here immediately updates the public{' '}
                  <strong>Rojel Nigeria Limited</strong> website and syncs securely to the live
                  cloud server.
                </p>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <button type="button" className="btn btn-dark btn-sm" onClick={() => setActiveTab('company')}>
                    Edit Company &amp; Hero
                  </button>
                  <button type="button" className="btn btn-sm" onClick={() => setActiveTab('projects')}>
                    Add New Project
                  </button>
                  <button type="button" className="btn btn-sm" onClick={() => setActiveTab('inquiries')}>
                    Open Inquiries Inbox ({newInquiryCount})
                  </button>
                  <button type="button" className="btn btn-sm" onClick={() => setActiveTab('gallery')}>
                    Manage Past Projects Gallery
                  </button>
                </div>
              </div>
            </>
          )}

          {/* ---------------- 2. COMPANY & HERO ---------------- */}
          {activeTab === 'company' && (
            <form className="admin-card" onSubmit={handleSaveCompany}>
              <h2 style={{ fontFamily: 'var(--font-display)', margin: 0, fontSize: 24 }}>
                Company Profile, Hero Copy &amp; Contact Information
              </h2>

              <div className="admin-form-grid">
                <div className="neo-field">
                  <label htmlFor="c-full">Company Full Name</label>
                  <input
                    id="c-full"
                    className="neo-input"
                    value={companyDraft.fullName}
                    onChange={(e) => setCompanyDraft({ ...companyDraft, fullName: e.target.value })}
                  />
                </div>
                <div className="neo-field">
                  <label htmlFor="c-wordmark">Hero Giant Wordmark</label>
                  <input
                    id="c-wordmark"
                    className="neo-input"
                    value={companyDraft.heroWordmark}
                    onChange={(e) => setCompanyDraft({ ...companyDraft, heroWordmark: e.target.value })}
                  />
                </div>
                <div className="neo-field">
                  <label htmlFor="c-tagline">Brand Tagline</label>
                  <input
                    id="c-tagline"
                    className="neo-input"
                    value={companyDraft.tagline}
                    onChange={(e) => setCompanyDraft({ ...companyDraft, tagline: e.target.value })}
                  />
                </div>
                <div className="neo-field">
                  <label htmlFor="c-spec">Area of Specialization</label>
                  <input
                    id="c-spec"
                    className="neo-input"
                    value={companyDraft.specialization}
                    onChange={(e) => setCompanyDraft({ ...companyDraft, specialization: e.target.value })}
                  />
                </div>
                <div className="neo-field">
                  <label htmlFor="c-phone">Primary Phone</label>
                  <input
                    id="c-phone"
                    className="neo-input"
                    value={companyDraft.primaryPhone}
                    onChange={(e) =>
                      setCompanyDraft({
                        ...companyDraft,
                        primaryPhone: e.target.value,
                        primaryPhoneFormatted: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="neo-field">
                  <label htmlFor="c-email1">Primary Email</label>
                  <input
                    id="c-email1"
                    className="neo-input"
                    value={companyDraft.primaryEmail}
                    onChange={(e) => setCompanyDraft({ ...companyDraft, primaryEmail: e.target.value })}
                  />
                </div>
                <div className="neo-field">
                  <label htmlFor="c-addr">Head Office Address</label>
                  <input
                    id="c-addr"
                    className="neo-input"
                    value={companyDraft.headOfficeAddress}
                    onChange={(e) => setCompanyDraft({ ...companyDraft, headOfficeAddress: e.target.value })}
                  />
                </div>
              </div>

              <div className="neo-field">
                <label htmlFor="c-sub">Hero Subtitle</label>
                <textarea
                  id="c-sub"
                  rows={3}
                  className="neo-textarea"
                  value={companyDraft.heroSubtitle}
                  onChange={(e) => setCompanyDraft({ ...companyDraft, heroSubtitle: e.target.value })}
                />
              </div>

              <div className="neo-field">
                <label htmlFor="c-mdark">Dark Marquee Items (separate with |)</label>
                <input
                  id="c-mdark"
                  className="neo-input"
                  value={marqueeDarkText}
                  onChange={(e) => setMarqueeDarkText(e.target.value)}
                />
              </div>

              <div className="neo-field">
                <label htmlFor="c-mgold">Gold Marquee Items (separate with |)</label>
                <input
                  id="c-mgold"
                  className="neo-input"
                  value={marqueeGoldText}
                  onChange={(e) => setMarqueeGoldText(e.target.value)}
                />
              </div>

              <div>
                <button type="submit" className="btn btn-gold">
                  <Save size={15} /> Save &amp; Publish Changes
                </button>
              </div>
            </form>
          )}

          {/* ---------------- 3. 17 COMPETENCES ---------------- */}
          {activeTab === 'competences' && (
            <>
              <form className="admin-card is-butter" onSubmit={handleAddCompetence}>
                <h2 style={{ fontFamily: 'var(--font-display)', margin: 0, fontSize: 22 }}>
                  Add New Engineering Competence
                </h2>
                <div className="admin-form-grid">
                  <div className="neo-field">
                    <label htmlFor="nc-text">Competence Description</label>
                    <input
                      id="nc-text"
                      className="neo-input"
                      placeholder="e.g., Solar Microgrid & Industrial Power Substations"
                      value={newCompText}
                      onChange={(e) => setNewCompText(e.target.value)}
                      required
                    />
                  </div>
                  <div className="neo-field">
                    <label htmlFor="nc-cat">Discipline Category</label>
                    <select
                      id="nc-cat"
                      className="neo-select"
                      value={newCompCat}
                      onChange={(e) => setNewCompCat(e.target.value)}
                    >
                      <option value="civil">Civil &amp; Bridges</option>
                      <option value="oilgas">Oil &amp; Gas EPC</option>
                      <option value="marine">Marine &amp; Hydraulic</option>
                      <option value="steel">Steel &amp; Buildings</option>
                      <option value="environmental">Environmental &amp; FM</option>
                    </select>
                  </div>
                </div>
                <div>
                  <button type="submit" className="btn btn-dark btn-sm">
                    <Plus size={15} /> Add Competence to Live Schedule
                  </button>
                </div>
              </form>

              <div className="admin-card">
                <h3 style={{ fontFamily: 'var(--font-display)', margin: 0, fontSize: 20 }}>
                  Active Technical Schedule ({content.competences.length} Items)
                </h3>
                {content.competences.map((item) => (
                  <div key={item.num} className="admin-row-item">
                    <div>
                      <span className="mono-tag" style={{ padding: '3px 8px', fontSize: 10, marginRight: 8 }}>
                        {item.num} • {item.category.toUpperCase()}
                      </span>
                      <strong style={{ fontSize: 14.5 }}>{item.text}</strong>
                    </div>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => handleDeleteCompetence(item.num)}
                      aria-label={`Delete competence ${item.num}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* ---------------- 4. PROJECTS SHOWCASE ---------------- */}
          {activeTab === 'projects' && (
            <>
              <form className="admin-card" onSubmit={handleSaveReelSection}>
                <h2 style={{ fontFamily: 'var(--font-display)', margin: 0, fontSize: 22 }}>
                  Showcase Section Title &amp; Intro Write-Up
                </h2>
                <div className="neo-field">
                  <label htmlFor="rs-heading">Section Heading</label>
                  <input
                    id="rs-heading"
                    className="neo-input"
                    value={reelSectionDraft.heading}
                    onChange={(e) => setReelSectionDraft({ ...reelSectionDraft, heading: e.target.value })}
                    required
                  />
                </div>
                <div className="neo-field">
                  <label htmlFor="rs-sub">Section Intro Write-Up</label>
                  <textarea
                    id="rs-sub"
                    rows={2}
                    className="neo-textarea"
                    value={reelSectionDraft.subtitle}
                    onChange={(e) => setReelSectionDraft({ ...reelSectionDraft, subtitle: e.target.value })}
                  />
                </div>
                <div>
                  <button type="submit" className="btn btn-gold btn-sm">
                    <Save size={14} /> Save Section Heading &amp; Intro
                  </button>
                </div>
              </form>

              <form className="admin-card is-butter" onSubmit={handleAddProject}>
                <h2 style={{ fontFamily: 'var(--font-display)', margin: 0, fontSize: 22 }}>
                  Add New Project Card
                </h2>
                <div className="admin-form-grid">
                  <div className="neo-field">
                    <label htmlFor="np-title">Project Title</label>
                    <input
                      id="np-title"
                      className="neo-input"
                      placeholder="e.g., Enugu-Abakaliki Reinforced Flyover Bridge"
                      value={newProj.title}
                      onChange={(e) => setNewProj({ ...newProj, title: e.target.value })}
                      required
                    />
                  </div>
                  <div className="neo-field">
                    <label htmlFor="np-tag">Discipline Tag</label>
                    <input
                      id="np-tag"
                      className="neo-input"
                      value={newProj.tag}
                      onChange={(e) => setNewProj({ ...newProj, tag: e.target.value })}
                    />
                  </div>
                  <div className="neo-field">
                    <label htmlFor="np-terrain">Terrain / Location</label>
                    <input
                      id="np-terrain"
                      className="neo-input"
                      value={newProj.terrain}
                      onChange={(e) => setNewProj({ ...newProj, terrain: e.target.value })}
                    />
                  </div>
                  <div className="neo-field">
                    <label htmlFor="np-frame">Card Frame Color</label>
                    <select
                      id="np-frame"
                      className="neo-select"
                      value={newProj.frameColor}
                      onChange={(e) => setNewProj({ ...newProj, frameColor: e.target.value })}
                    >
                      <option value="#F5C400">Rojel Gold</option>
                      <option value="#1E1E1E">Carbon Black</option>
                    </select>
                  </div>
                </div>

                <div className="neo-field">
                  <label htmlFor="np-img">Project Photo (Upload File or Paste URL)</label>
                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                    <label className="btn btn-sm" style={{ cursor: 'pointer' }}>
                      <Upload size={14} />{' '}
                      {uploadingTarget === 'new' ? 'Uploading Photo...' : 'Upload Photo'}
                      <input
                        type="file"
                        accept="image/*"
                        style={{ display: 'none' }}
                        onChange={(e) => handleUploadImage(e.target.files?.[0], 'new')}
                      />
                    </label>
                    <input
                      id="np-img"
                      className="neo-input"
                      style={{ flex: '1 1 260px' }}
                      placeholder="Or paste HTTPS image URL..."
                      value={newProj.imageUrl}
                      onChange={(e) => setNewProj({ ...newProj, imageUrl: e.target.value })}
                    />
                  </div>
                  {newProj.imageUrl && (
                    <img
                      src={newProj.imageUrl}
                      alt="New project preview"
                      style={{
                        marginTop: 8,
                        maxHeight: 140,
                        borderRadius: 10,
                        border: '2px solid #1E1E1E',
                        objectFit: 'cover',
                      }}
                    />
                  )}
                </div>

                <div className="neo-field">
                  <label htmlFor="np-specs">Write-Up / Technical Scope</label>
                  <textarea
                    id="np-specs"
                    rows={2}
                    className="neo-textarea"
                    placeholder="Key engineering milestones, piling depth, tonnage, or EPC scope..."
                    value={newProj.specs}
                    onChange={(e) => setNewProj({ ...newProj, specs: e.target.value })}
                  />
                </div>
                <div>
                  <button type="submit" className="btn btn-dark btn-sm" disabled={uploadingTarget === 'new'}>
                    <Plus size={15} /> Publish Project to Live Showcase
                  </button>
                </div>
              </form>

              <div className="admin-card">
                <h3 style={{ fontFamily: 'var(--font-display)', margin: 0, fontSize: 20 }}>
                  Published Showcase Projects ({content.projects.length})
                </h3>
                <p style={{ margin: 0, fontSize: 13.5, color: 'var(--muted)' }}>
                  Click <strong>Edit</strong> on any card to change its photo, title, location, or
                  write-up. Changes update the live site immediately.
                </p>
                {content.projects.map((p) => {
                  const isEditing = editingProjId === p.id && editProjDraft;
                  if (isEditing) {
                    return (
                      <form
                        key={p.id}
                        onSubmit={handleSaveEditProject}
                        className="admin-row-item"
                        style={{
                          flexDirection: 'column',
                          alignItems: 'stretch',
                          gap: 12,
                          background: '#FFF8DF',
                          borderColor: '#1E1E1E',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <strong style={{ fontFamily: 'var(--font-mono)', fontSize: 11.5 }}>
                            EDITING PROJECT CARD
                          </strong>
                          <button
                            type="button"
                            className="btn btn-sm"
                            onClick={() => {
                              setEditingProjId(null);
                              setEditProjDraft(null);
                            }}
                          >
                            <X size={14} /> Cancel
                          </button>
                        </div>

                        <div className="admin-form-grid">
                          <div className="neo-field">
                            <label htmlFor={`ep-title-${p.id}`}>Project Title</label>
                            <input
                              id={`ep-title-${p.id}`}
                              className="neo-input"
                              value={editProjDraft.title}
                              onChange={(e) =>
                                setEditProjDraft({ ...editProjDraft, title: e.target.value })
                              }
                              required
                            />
                          </div>
                          <div className="neo-field">
                            <label htmlFor={`ep-tag-${p.id}`}>Discipline Tag</label>
                            <input
                              id={`ep-tag-${p.id}`}
                              className="neo-input"
                              value={editProjDraft.tag}
                              onChange={(e) =>
                                setEditProjDraft({ ...editProjDraft, tag: e.target.value })
                              }
                            />
                          </div>
                          <div className="neo-field">
                            <label htmlFor={`ep-terrain-${p.id}`}>Location / Terrain</label>
                            <input
                              id={`ep-terrain-${p.id}`}
                              className="neo-input"
                              value={editProjDraft.terrain}
                              onChange={(e) =>
                                setEditProjDraft({ ...editProjDraft, terrain: e.target.value })
                              }
                            />
                          </div>
                          <div className="neo-field">
                            <label htmlFor={`ep-frame-${p.id}`}>Card Frame Color</label>
                            <select
                              id={`ep-frame-${p.id}`}
                              className="neo-select"
                              value={editProjDraft.frameColor}
                              onChange={(e) =>
                                setEditProjDraft({ ...editProjDraft, frameColor: e.target.value })
                              }
                            >
                              <option value="#F5C400">Rojel Gold</option>
                              <option value="#1E1E1E">Carbon Black</option>
                            </select>
                          </div>
                        </div>

                        <div className="neo-field">
                          <label htmlFor={`ep-img-${p.id}`}>Change Project Photo</label>
                          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                            <label className="btn btn-sm" style={{ cursor: 'pointer' }}>
                              <Upload size={14} />{' '}
                              {uploadingTarget === 'edit' ? 'Uploading Photo...' : 'Upload New Photo'}
                              <input
                                type="file"
                                accept="image/*"
                                style={{ display: 'none' }}
                                onChange={(e) => handleUploadImage(e.target.files?.[0], 'edit')}
                              />
                            </label>
                            <input
                              id={`ep-img-${p.id}`}
                              className="neo-input"
                              style={{ flex: '1 1 260px' }}
                              placeholder="Or paste HTTPS image URL..."
                              value={editProjDraft.imageUrl}
                              onChange={(e) =>
                                setEditProjDraft({ ...editProjDraft, imageUrl: e.target.value })
                              }
                            />
                          </div>
                          {editProjDraft.imageUrl && (
                            <img
                              src={editProjDraft.imageUrl}
                              alt={editProjDraft.title}
                              style={{
                                marginTop: 8,
                                maxHeight: 150,
                                borderRadius: 10,
                                border: '2px solid #1E1E1E',
                                objectFit: 'cover',
                              }}
                            />
                          )}
                        </div>

                        <div className="neo-field">
                          <label htmlFor={`ep-specs-${p.id}`}>Write-Up / Description</label>
                          <textarea
                            id={`ep-specs-${p.id}`}
                            rows={3}
                            className="neo-textarea"
                            value={editProjDraft.specs}
                            onChange={(e) =>
                              setEditProjDraft({ ...editProjDraft, specs: e.target.value })
                            }
                          />
                        </div>

                        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                          <button
                            type="submit"
                            className="btn btn-gold btn-sm"
                            disabled={uploadingTarget === 'edit'}
                          >
                            <Save size={14} /> Save Project Changes
                          </button>
                        </div>
                      </form>
                    );
                  }

                  return (
                    <div key={p.id} className="admin-row-item" style={{ gap: 14, flexWrap: 'wrap' }}>
                      {p.imageUrl && (
                        <img
                          src={p.imageUrl}
                          alt={p.title}
                          style={{
                            width: 88,
                            height: 66,
                            borderRadius: 10,
                            border: '2px solid #1E1E1E',
                            objectFit: 'cover',
                            flexShrink: 0,
                          }}
                        />
                      )}
                      <div style={{ flex: '1 1 260px' }}>
                        <span className="mono-tag is-paper" style={{ padding: '3px 8px', fontSize: 10, marginRight: 8 }}>
                          {p.tag} • {p.terrain}
                        </span>
                        <div style={{ fontWeight: 800, fontSize: 16, marginTop: 6 }}>{p.title}</div>
                        <div style={{ fontSize: 13.5, color: 'var(--muted)', marginTop: 4 }}>{p.specs}</div>
                      </div>
                      <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                        <button
                          type="button"
                          className="btn btn-gold btn-sm"
                          onClick={() => handleStartEditProject(p)}
                        >
                          <Pencil size={14} /> Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() => handleDeleteProject(p.id)}
                          aria-label={`Delete ${p.title}`}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {/* ---------------- 4B. PAST PROJECTS GALLERY ---------------- */}
          {activeTab === 'gallery' && (
            <AdminGalleryTab
              gallery={content.gallery || []}
              onPersistContent={persistContent}
            />
          )}

          {/* ---------------- 5. LEADERSHIP & OFFICES ---------------- */}
          {activeTab === 'people' && (
            <>
              <div className="admin-card">
                <h2 style={{ fontFamily: 'var(--font-display)', margin: 0, fontSize: 22 }}>
                  Executive Leadership Lanyards
                </h2>
                {content.leadership.map((leader, idx) => (
                  <div key={leader.name} className="admin-row-item" style={{ flexDirection: 'column', gap: 10 }}>
                    <div className="admin-form-grid" style={{ width: '100%' }}>
                      <div className="neo-field">
                        <label htmlFor={`ld-name-${idx}`}>Name ({leader.role})</label>
                        <input
                          id={`ld-name-${idx}`}
                          className="neo-input"
                          value={leader.name}
                          onChange={(e) =>
                            persistContent((prev) => ({
                              ...prev,
                              leadership: prev.leadership.map((l, i) =>
                                i === idx ? { ...l, name: e.target.value } : l
                              ),
                            }))
                          }
                        />
                      </div>
                      <div className="neo-field">
                        <label htmlFor={`ld-tag-${idx}`}>Focus Area</label>
                        <input
                          id={`ld-tag-${idx}`}
                          className="neo-input"
                          value={leader.tag}
                          onChange={(e) =>
                            persistContent((prev) => ({
                              ...prev,
                              leadership: prev.leadership.map((l, i) =>
                                i === idx ? { ...l, tag: e.target.value } : l
                              ),
                            }))
                          }
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="admin-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                  <h2 style={{ fontFamily: 'var(--font-display)', margin: 0, fontSize: 22 }}>
                    Regional Offices ({content.offices.length})
                  </h2>
                  <div className="toggle-switch" onClick={() => toggleFlag('showPortHarcourtAndAbuja')}>
                    <div className={`toggle-track ${content.featureFlags?.showPortHarcourtAndAbuja !== false ? 'is-on' : ''}`}>
                      <div className="toggle-knob" />
                    </div>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700 }}>
                      SHOW PORT HARCOURT &amp; ABUJA HUBS
                    </span>
                  </div>
                </div>

                {content.offices.map((o) => {
                  const isEditing = editingOfficeId === o.id && editOfficeDraft;
                  if (isEditing) {
                    return (
                      <form
                        key={o.id}
                        onSubmit={handleSaveEditOffice}
                        className="admin-row-item"
                        style={{
                          flexDirection: 'column',
                          alignItems: 'stretch',
                          gap: 12,
                          background: '#FFF8DF',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <strong style={{ fontFamily: 'var(--font-mono)', fontSize: 11.5 }}>
                            EDITING {o.featured ? 'HEAD OFFICE' : 'BRANCH OFFICE'}
                          </strong>
                          <button
                            type="button"
                            className="btn btn-sm"
                            onClick={() => {
                              setEditingOfficeId(null);
                              setEditOfficeDraft(null);
                            }}
                          >
                            <X size={14} /> Cancel
                          </button>
                        </div>

                        <div className="admin-form-grid">
                          <div className="neo-field">
                            <label htmlFor={`eo-city-${o.id}`}>City / State</label>
                            <input
                              id={`eo-city-${o.id}`}
                              className="neo-input"
                              value={editOfficeDraft.city}
                              onChange={(e) => setEditOfficeDraft({ ...editOfficeDraft, city: e.target.value })}
                              required
                            />
                          </div>
                          <div className="neo-field">
                            <label htmlFor={`eo-tag-${o.id}`}>Hub Badge Tag</label>
                            <input
                              id={`eo-tag-${o.id}`}
                              className="neo-input"
                              value={editOfficeDraft.tag}
                              onChange={(e) => setEditOfficeDraft({ ...editOfficeDraft, tag: e.target.value })}
                            />
                          </div>
                          <div className="neo-field">
                            <label htmlFor={`eo-phones-${o.id}`}>Phone Numbers (comma-separated)</label>
                            <input
                              id={`eo-phones-${o.id}`}
                              className="neo-input"
                              value={editOfficeDraft.phonesText}
                              onChange={(e) => setEditOfficeDraft({ ...editOfficeDraft, phonesText: e.target.value })}
                            />
                          </div>
                          {!o.featured && (
                            <div className="neo-field">
                              <label htmlFor={`eo-theme-${o.id}`}>Sub-Office Card Color</label>
                              <select
                                id={`eo-theme-${o.id}`}
                                className="neo-select"
                                value={editOfficeDraft.cardTheme}
                                onChange={(e) => setEditOfficeDraft({ ...editOfficeDraft, cardTheme: e.target.value })}
                              >
                                <option value="white">White Card</option>
                                <option value="black">Black Card</option>
                              </select>
                            </div>
                          )}
                        </div>

                        <div className="neo-field">
                          <label htmlFor={`eo-addr-${o.id}`}>Full Street Address</label>
                          <input
                            id={`eo-addr-${o.id}`}
                            className="neo-input"
                            value={editOfficeDraft.address}
                            onChange={(e) => setEditOfficeDraft({ ...editOfficeDraft, address: e.target.value })}
                            required
                          />
                        </div>

                        <div>
                          <button type="submit" className="btn btn-gold btn-sm">
                            <Save size={14} /> Save Office Changes
                          </button>
                        </div>
                      </form>
                    );
                  }

                  return (
                    <div key={o.id} className="admin-row-item" style={{ flexWrap: 'wrap', gap: 12 }}>
                      <div style={{ flex: '1 1 260px' }}>
                        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                          <span className="mono-tag" style={{ padding: '3px 8px', fontSize: 10 }}>
                            {o.tag}
                          </span>
                          {!o.featured && (
                            <span
                              className="mono-tag"
                              style={{
                                padding: '3px 8px',
                                fontSize: 10,
                                background: o.cardTheme === 'black' ? '#141417' : '#FFFFFF',
                                color: o.cardTheme === 'black' ? '#F5C400' : '#1E1E1E',
                              }}
                            >
                              CARD: {o.cardTheme === 'black' ? 'BLACK' : 'WHITE'}
                            </span>
                          )}
                        </div>
                        <div style={{ fontWeight: 800, fontSize: 16, marginTop: 6 }}>{o.city}</div>
                        <div style={{ fontSize: 13.5, color: 'var(--muted)' }}>{o.address}</div>
                        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 12, marginTop: 4 }}>
                          {o.phones.join(' • ')}
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                        <button type="button" className="btn btn-gold btn-sm" onClick={() => handleStartEditOffice(o)}>
                          <Pencil size={13} /> Edit
                        </button>
                        {!o.featured && (
                          <button type="button" className="btn btn-sm" onClick={() => handleDeleteOffice(o.id)} aria-label={`Delete ${o.city}`}>
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}

                <form onSubmit={handleAddOffice} style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 8 }}>
                  <strong style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}>+ ADD NEW BRANCH OFFICE</strong>
                  <div className="admin-form-grid">
                    <input
                      className="neo-input"
                      placeholder="City / State (e.g., Lagos Branch)"
                      value={newOffice.city}
                      onChange={(e) => setNewOffice({ ...newOffice, city: e.target.value })}
                      required
                    />
                    <input
                      className="neo-input"
                      placeholder="Phone number"
                      value={newOffice.phone}
                      onChange={(e) => setNewOffice({ ...newOffice, phone: e.target.value })}
                    />
                    <input
                      className="neo-input"
                      placeholder="Hub Tag (e.g., SOUTH-WEST HUB)"
                      value={newOffice.tag}
                      onChange={(e) => setNewOffice({ ...newOffice, tag: e.target.value })}
                    />
                    <select
                      className="neo-select"
                      value={newOffice.cardTheme}
                      onChange={(e) => setNewOffice({ ...newOffice, cardTheme: e.target.value })}
                      aria-label="Sub-Office Card Color"
                    >
                      <option value="white">Card Color: White</option>
                      <option value="black">Card Color: Black</option>
                    </select>
                  </div>
                  <input
                    className="neo-input"
                    placeholder="Full street address"
                    value={newOffice.address}
                    onChange={(e) => setNewOffice({ ...newOffice, address: e.target.value })}
                    required
                  />
                  <div>
                    <button type="submit" className="btn btn-gold btn-sm">
                      <Plus size={14} /> Add Office
                    </button>
                  </div>
                </form>
              </div>
            </>
          )}

          {/* ---------------- 6. TECHNICAL FAQS ---------------- */}
          {activeTab === 'faqs' && (
            <>
              <form className="admin-card is-butter" onSubmit={handleAddFaq}>
                <h2 style={{ fontFamily: 'var(--font-display)', margin: 0, fontSize: 22 }}>
                  Add New Technical FAQ
                </h2>
                <input
                  className="neo-input"
                  placeholder="Question"
                  value={newFaq.q}
                  onChange={(e) => setNewFaq({ ...newFaq, q: e.target.value })}
                  required
                />
                <textarea
                  rows={3}
                  className="neo-textarea"
                  placeholder="Answer"
                  value={newFaq.a}
                  onChange={(e) => setNewFaq({ ...newFaq, a: e.target.value })}
                  required
                />
                <div>
                  <button type="submit" className="btn btn-dark btn-sm">
                    <Plus size={14} /> Publish FAQ
                  </button>
                </div>
              </form>

              <div className="admin-card">
                <h3 style={{ fontFamily: 'var(--font-display)', margin: 0, fontSize: 20 }}>
                  Published Technical FAQs ({content.faqs.length})
                </h3>
                <p style={{ margin: 0, fontSize: 13.5, color: 'var(--muted)' }}>
                  Reorder questions with ↑ / ↓, click <strong>Edit</strong> to update wording, or
                  remove any FAQ.
                </p>

                {content.faqs.map((f, idx) => {
                  const isEditing = editingFaqIdx === idx && editFaqDraft;
                  if (isEditing) {
                    return (
                      <form
                        key={idx}
                        onSubmit={handleSaveEditFaq}
                        className="admin-row-item"
                        style={{
                          flexDirection: 'column',
                          alignItems: 'stretch',
                          gap: 10,
                          background: '#FFF8DF',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <strong style={{ fontFamily: 'var(--font-mono)', fontSize: 11.5 }}>
                            EDITING FAQ #{idx + 1}
                          </strong>
                          <button
                            type="button"
                            className="btn btn-sm"
                            onClick={() => {
                              setEditingFaqIdx(null);
                              setEditFaqDraft(null);
                            }}
                          >
                            <X size={14} /> Cancel
                          </button>
                        </div>
                        <input
                          className="neo-input"
                          value={editFaqDraft.q}
                          onChange={(e) => setEditFaqDraft({ ...editFaqDraft, q: e.target.value })}
                          required
                        />
                        <textarea
                          rows={3}
                          className="neo-textarea"
                          value={editFaqDraft.a}
                          onChange={(e) => setEditFaqDraft({ ...editFaqDraft, a: e.target.value })}
                          required
                        />
                        <div>
                          <button type="submit" className="btn btn-gold btn-sm">
                            <Save size={14} /> Save FAQ
                          </button>
                        </div>
                      </form>
                    );
                  }

                  return (
                    <div key={idx} className="admin-row-item" style={{ flexWrap: 'wrap', gap: 12 }}>
                      <div style={{ flex: '1 1 280px' }}>
                        <span className="mono-tag is-paper" style={{ padding: '2px 8px', fontSize: 10, marginBottom: 6 }}>
                          FAQ #{idx + 1}
                        </span>
                        <div style={{ fontWeight: 800, fontSize: 15, marginTop: 4 }}>{f.q}</div>
                        <div style={{ fontSize: 13.5, color: 'var(--muted)', marginTop: 4 }}>{f.a}</div>
                      </div>
                      <div style={{ display: 'flex', gap: 6, flexShrink: 0, alignItems: 'center' }}>
                        <button
                          type="button"
                          className="btn btn-sm"
                          disabled={idx === 0}
                          onClick={() => handleMoveFaq(idx, -1)}
                          title="Move Up"
                          aria-label={`Move FAQ ${idx + 1} up`}
                        >
                          <ArrowUp size={13} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm"
                          disabled={idx === content.faqs.length - 1}
                          onClick={() => handleMoveFaq(idx, 1)}
                          title="Move Down"
                          aria-label={`Move FAQ ${idx + 1} down`}
                        >
                          <ArrowDown size={13} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-gold btn-sm"
                          onClick={() => handleStartEditFaq(idx, f)}
                        >
                          <Pencil size={13} /> Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() => handleDeleteFaq(idx)}
                          aria-label={`Delete FAQ ${idx + 1}`}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {/* ---------------- 7. PROJECT INQUIRIES INBOX ---------------- */}
          {activeTab === 'inquiries' && (
            <div className="admin-card">
              <h2 style={{ fontFamily: 'var(--font-display)', margin: 0, fontSize: 24 }}>
                Consultations ({inquiries.length})
              </h2>
              <p style={{ margin: 0, fontSize: 14, color: 'var(--muted)' }}>
                Consultation bookings and appointment requests from the website appear here
                automatically so your team can review details and update their status.
              </p>

              {inquiries.length === 0 ? (
                <p style={{ margin: 0, fontSize: 14, color: 'var(--muted)' }}>
                  No consultations yet. New bookings from the website will appear here automatically.
                </p>
              ) : (
                inquiries.map((inq) => {
                  const emailMatch = String(inq.contact || '').match(
                    /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i
                  );
                  const clientEmail = emailMatch ? emailMatch[0] : '';
                  const isReplyOpen = replyOpenId === inq.id;
                  const feedback = replyNotice[inq.id];

                  return (
                    <div
                      key={inq.id}
                      className="admin-row-item"
                      style={{ flexDirection: 'column', alignItems: 'stretch', gap: 14 }}
                    >
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div style={{ flex: '1 1 340px' }}>
                          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 6 }}>
                            <span
                              className="mono-tag"
                              style={{
                                padding: '3px 9px',
                                fontSize: 10,
                                background:
                                  inq.status === 'New'
                                    ? '#F5C400'
                                    : inq.status === 'Proposal Sent'
                                      ? '#10B981'
                                      : '#EEF0F4',
                                color: inq.status === 'Proposal Sent' ? '#FFFFFF' : '#1E1E1E',
                              }}
                            >
                              {inq.status}
                            </span>
                            <span className="mono-tag is-paper" style={{ padding: '3px 9px', fontSize: 10 }}>
                              {inq.terrain} • {inq.hub}
                            </span>
                          </div>
                          <div style={{ fontWeight: 800, fontSize: 17 }}>
                            {inq.name} {inq.org ? `— ${inq.org}` : ''}
                          </div>
                          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 12, marginTop: 2 }}>
                            {inq.discipline} {inq.contact ? `• ${inq.contact}` : ''}
                          </div>
                          {inq.notes && (
                            <p style={{ margin: '8px 0 0', fontSize: 14, color: 'var(--muted)' }}>{inq.notes}</p>
                          )}
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, minWidth: 180 }}>
                          <select
                            className="neo-select"
                            style={{ padding: '8px 12px', fontSize: 13 }}
                            value={inq.status}
                            onChange={(e) => setInquiryStatus(inq.id, e.target.value)}
                            aria-label={`Status for ${inq.name}`}
                          >
                            <option value="New">New</option>
                            <option value="Reviewing">Reviewing</option>
                            <option value="Proposal Sent">Proposal Sent</option>
                            <option value="Archived">Archived</option>
                          </select>

                          <div style={{ display: 'flex', gap: 8 }}>
                            <button
                              type="button"
                              className={`btn btn-sm ${isReplyOpen ? 'btn-dark' : 'btn-gold'}`}
                              style={{ flex: 1, justifyContent: 'center' }}
                              onClick={() => setReplyOpenId(isReplyOpen ? null : inq.id)}
                              disabled={!clientEmail}
                              title={clientEmail ? `Reply to ${clientEmail}` : 'No email address provided'}
                            >
                              <Mail size={13} /> {isReplyOpen ? 'Close' : 'Reply'}
                            </button>
                            <button
                              type="button"
                              className="btn btn-sm"
                              style={{ color: '#B91C1C', borderColor: '#B91C1C' }}
                              disabled={deleteBusyId === inq.id}
                              onClick={async () => {
                                if (!window.confirm(`Delete consultation from ${inq.name}?`)) return;
                                setDeleteBusyId(inq.id);
                                try {
                                  await removeInquiry(inq.id);
                                } catch (err) {
                                  setReplyNotice((prev) => ({
                                    ...prev,
                                    [inq.id]: { type: 'err', text: err.message || 'Could not delete.' },
                                  }));
                                } finally {
                                  setDeleteBusyId(null);
                                }
                              }}
                              aria-label={`Delete consultation from ${inq.name}`}
                            >
                              <Trash2 size={13} /> {deleteBusyId === inq.id ? '...' : 'Delete'}
                            </button>
                          </div>
                        </div>
                      </div>

                      {feedback && (
                        <div
                          style={{
                            fontSize: 13,
                            fontWeight: 700,
                            color: feedback.type === 'ok' ? '#047857' : '#B91C1C',
                          }}
                        >
                          {feedback.type === 'ok' && (
                            <CheckCircle2 size={14} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                          )}
                          {feedback.text}
                        </div>
                      )}

                      {Array.isArray(inq.replies) && inq.replies.length > 0 && (
                        <div
                          style={{
                            background: '#F8F9FA',
                            border: '2px solid rgba(30, 30, 30, 0.2)',
                            borderRadius: 12,
                            padding: '12px 14px',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 10,
                          }}
                        >
                          <div
                            style={{
                              fontFamily: 'var(--font-mono)',
                              fontSize: 11,
                              fontWeight: 800,
                              letterSpacing: '0.06em',
                              color: '#1E1E1E',
                            }}
                          >
                            SENT REPLIES ({inq.replies.length})
                          </div>
                          {inq.replies.map((rep) => (
                            <div
                              key={rep.id}
                              style={{
                                background: '#FFFFFF',
                                borderLeft: '4px solid #F5C400',
                                borderRadius: 8,
                                padding: '10px 12px',
                                boxShadow: '0 1px 0 rgba(30,30,30,0.08)',
                              }}
                            >
                              <div
                                style={{
                                  display: 'flex',
                                  justifyContent: 'space-between',
                                  flexWrap: 'wrap',
                                  gap: 6,
                                  fontFamily: 'var(--font-mono)',
                                  fontSize: 11,
                                  color: 'var(--muted)',
                                  marginBottom: 4,
                                }}
                              >
                                <span>
                                  <strong style={{ color: 'var(--ink)' }}>{rep.senderName || 'Admin'}</strong> → {rep.recipientEmail}
                                </span>
                                {rep.createdAt && <span>{new Date(rep.createdAt).toLocaleString()}</span>}
                              </div>
                              <div style={{ fontSize: 13.5, lineHeight: 1.55, color: 'var(--ink)', whiteSpace: 'pre-wrap' }}>
                                {rep.message}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {isReplyOpen && clientEmail && (
                        <form
                          style={{
                            background: '#FFFBEF',
                            border: '2.5px solid #1E1E1E',
                            borderRadius: 14,
                            padding: 14,
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 10,
                          }}
                          onSubmit={async (e) => {
                            e.preventDefault();
                            const msg = String(replyDrafts[inq.id] || '').trim();
                            if (!msg) return;
                            setReplyBusyId(inq.id);
                            setReplyNotice((prev) => ({ ...prev, [inq.id]: null }));
                            try {
                              await replyToInquiry(inq.id, {
                                message: msg,
                                subject: `Re: Consultation Request (${inq.discipline}) — Rojel Nigeria Limited`,
                              });
                              setReplyDrafts((prev) => ({ ...prev, [inq.id]: '' }));
                              setReplyOpenId(null);
                              setReplyNotice((prev) => ({
                                ...prev,
                                [inq.id]: {
                                  type: 'ok',
                                  text: `Reply email sent directly to ${clientEmail}!`,
                                },
                              }));
                            } catch (err) {
                              setReplyNotice((prev) => ({
                                ...prev,
                                [inq.id]: {
                                  type: 'err',
                                  text: err.message || 'Could not send reply email.',
                                },
                              }));
                            } finally {
                              setReplyBusyId(null);
                            }
                          }}
                        >
                          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11.5, fontWeight: 700 }}>
                            REPLYING DIRECTLY TO: <span style={{ color: '#047857' }}>{clientEmail}</span>
                          </div>
                          <textarea
                            className="neo-textarea"
                            rows={3}
                            placeholder={`Write your reply to ${inq.name}... (lands directly in their inbox)`}
                            value={replyDrafts[inq.id] || ''}
                            onChange={(e) =>
                              setReplyDrafts((prev) => ({ ...prev, [inq.id]: e.target.value }))
                            }
                            required
                          />
                          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                            <button
                              type="button"
                              className="btn btn-sm"
                              onClick={() => setReplyOpenId(null)}
                            >
                              Cancel
                            </button>
                            <button
                              type="submit"
                              className="btn btn-dark btn-sm"
                              disabled={replyBusyId === inq.id}
                            >
                              <Send size={13} />{' '}
                              {replyBusyId === inq.id ? 'Sending...' : 'Send Reply Email'}
                            </button>
                          </div>
                        </form>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* ---------------- 7B. ADMIN ACCOUNTS ---------------- */}
          {activeTab === 'admins' && <AdminAccountsTab accessToken={adminUser.accessToken} />}

          {/* ---------------- 7C. SENT EMAILS ---------------- */}
          {activeTab === 'emails' && <EmailTemplatesTab accessToken={adminUser.accessToken} />}
        </main>
      </div>

      <SiteTour
        steps={ADMIN_TOUR_STEPS}
        storageKey="rojel_admin_tour_seen_v1"
        tourLabel="Admin Tour"
        onStepChange={(step) => {
          if (step?.tab) setActiveTab(step.tab);
        }}
        onScrollToTop={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      />
    </div>
  );
}
