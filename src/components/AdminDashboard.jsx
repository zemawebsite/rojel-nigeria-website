import React, { useState } from 'react';
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  Cloud,
  Database,
  Download,
  ExternalLink,
  FolderKanban,
  HelpCircle,
  Inbox,
  LayoutDashboard,
  ListChecks,
  Lock,
  LogOut,
  Plus,
  RotateCcw,
  Save,
  Sliders,
  Trash2,
  Users,
} from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import { RojelLogo } from './RojelArtwork';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'company', label: 'Company & Hero', icon: Building2 },
  { id: 'competences', label: '17 Competences', icon: ListChecks },
  { id: 'projects', label: 'Projects Showcase', icon: FolderKanban },
  { id: 'people', label: 'Leadership & Offices', icon: Users },
  { id: 'faqs', label: 'Technical FAQs', icon: HelpCircle },
  { id: 'inquiries', label: 'Project Brief Inbox', icon: Inbox },
  { id: 'modules', label: 'Planned Modules', icon: Sliders },
  { id: 'backend', label: 'Cloudflare + Supabase', icon: Database },
];

const PLANNED_MODULES = [
  {
    key: 'enableClientPortalModule',
    title: 'Client Portal & Milestone Tracker',
    desc: 'Let government ministries and energy clients sign in via Supabase Auth to view live construction milestones, site logs, and progress percentages.',
    stack: 'Supabase Auth + Postgres RLS',
  },
  {
    key: 'enableEquipmentFleetModule',
    title: 'Heavy Equipment & Plant Fleet Manager',
    desc: 'Showcase Rojel’s owned earthmoving, piling, dredging, and crane machinery availability for tender pre-qualification.',
    stack: 'Cloudflare D1 + R2 Media',
  },
  {
    key: 'enableDocumentVaultModule',
    title: 'Tender & Certification Vault (PDFs)',
    desc: 'Upload and manage downloadable Capability Statements, COREN/NSE registrations, HSE policies, and tax clearances.',
    stack: 'Supabase Storage (`rojel-media`)',
  },
  {
    key: 'enableCareersModule',
    title: 'Careers & Site Mobilization Board',
    desc: 'Post open civil, structural steel, HSE, and site supervisor roles and accept CV applications.',
    stack: 'Cloudflare D1 + Supabase Storage',
  },
  {
    key: 'enableNewsBlogModule',
    title: 'Site Progress News & Press Releases',
    desc: 'Publish project commissioning announcements, road/bridge milestones, and corporate press updates.',
    stack: 'Cloudflare D1 Edge Cache',
  },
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
    loginAdmin,
    logoutAdmin,
    resetToDefaults,
  } = useSiteContent();

  const [activeTab, setActiveTab] = useState('overview');
  const [loginEmail, setLoginEmail] = useState('admin@rojelnigeria.com');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // Local draft forms for Company & Hero
  const [companyDraft, setCompanyDraft] = useState(content.company);
  const [marqueeDarkText, setMarqueeDarkText] = useState(content.marqueeDark.join(' | '));
  const [marqueeGoldText, setMarqueeGoldText] = useState(content.marqueeGold.join(' | '));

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

  // New Office form
  const [newOffice, setNewOffice] = useState({
    city: '',
    tag: 'REGIONAL BRANCH',
    address: '',
    phone: '',
  });

  // New FAQ form
  const [newFaq, setNewFaq] = useState({ q: '', a: '' });

  const newInquiryCount = inquiries.filter((i) => i.status === 'New').length;

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoginError('');
    try {
      await loginAdmin(loginEmail, loginPassword);
    } catch (err) {
      setLoginError(err.message || 'Sign-in failed');
    }
  };

  if (!adminUser) {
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
              Edit site content, add projects &amp; competences, manage incoming tender briefs, and
              configure Cloudflare D1 + Supabase sync.
            </p>
          </div>

          <div
            style={{
              background: '#FFE7A5',
              border: '2.5px solid #1E1E1E',
              borderRadius: 12,
              padding: '10px 14px',
              fontFamily: 'var(--font-mono)',
              fontSize: 11,
              fontWeight: 700,
            }}
          >
            MODE: {backendStatus.activeMode.toUpperCase()}
            {!backendStatus.supabaseConfigured && ' — Click Sign In below for instant preview access.'}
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
            <label htmlFor="admin-pass">
              Password {!backendStatus.supabaseConfigured && '(Optional in Local Preview)'}
            </label>
            <input
              id="admin-pass"
              className="neo-input"
              type="password"
              placeholder={backendStatus.supabaseConfigured ? 'Supabase Admin Password' : 'Leave blank for preview'}
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
            />
          </div>

          {loginError && (
            <div style={{ color: '#B91C1C', fontWeight: 700, fontSize: 13 }}>{loginError}</div>
          )}

          <button type="submit" className="btn btn-gold">
            <Lock size={15} /> Sign In to Admin Dashboard
          </button>

          <button type="button" className="btn" onClick={onExitAdmin}>
            <ArrowLeft size={15} /> Back to Public Website
          </button>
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

  const handleDeleteProject = async (id) => {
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
          tag: newOffice.tag.trim() || 'REGIONAL OFFICE',
          city: newOffice.city.trim(),
          address: newOffice.address.trim(),
          phones: newOffice.phone ? [newOffice.phone.trim()] : [prev.company.primaryPhone],
          primaryTel: (newOffice.phone || prev.company.primaryPhone).replace(/[^+\d]/g, ''),
          mapsUrl: `https://maps.google.com/?q=${encodeURIComponent(newOffice.address.trim())}`,
        },
      ],
    }));
    setNewOffice({ city: '', tag: 'REGIONAL BRANCH', address: '', phone: '' });
  };

  const handleDeleteOffice = async (id) => {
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

  const handleDeleteFaq = async (idx) => {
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
      {/* Left Carbon Sidebar */}
      <aside className="admin-sidebar">
        <RojelLogo dark compact />

        <div
          style={{
            padding: '10px 12px',
            borderRadius: 12,
            background: 'rgba(245, 196, 0, 0.12)',
            border: '1.5px solid rgba(245, 196, 0, 0.45)',
            fontFamily: 'var(--font-mono)',
            fontSize: 10.5,
            lineHeight: 1.5,
          }}
        >
          <div style={{ color: '#F5C400', fontWeight: 700 }}>SIGNED IN</div>
          <div style={{ wordBreak: 'break-all' }}>{adminUser.email}</div>
          <div style={{ color: '#A1A1AA', marginTop: 2 }}>{adminUser.role}</div>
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
                    : null;
            return (
              <button
                key={t.id}
                type="button"
                className={`admin-nav-btn ${activeTab === t.id ? 'is-active' : ''}`}
                onClick={() => setActiveTab(t.id)}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
                  <Icon size={16} />
                  {t.label}
                </span>
                {badge !== null && <span className="admin-count-pill">{badge}</span>}
              </button>
            );
          })}
        </nav>

        <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
          <button type="button" className="btn btn-gold btn-sm" onClick={onExitAdmin}>
            <ExternalLink size={14} /> View Live Site
          </button>
          <button type="button" className="btn btn-sm" onClick={logoutAdmin}>
            <LogOut size={14} /> Sign Out
          </button>
        </div>
      </aside>

      {/* Right Main Area */}
      <div className="admin-main">
        <header className="admin-topbar">
          <div>
            <span className="mono-tag is-butter" style={{ marginRight: 10 }}>
              {backendStatus.activeMode}
            </span>
            <strong style={{ fontFamily: 'var(--font-display)', fontSize: 20 }}>
              {TABS.find((t) => t.id === activeTab)?.label}
            </strong>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            {syncMessage && (
              <span className="admin-toast">
                <CheckCircle2 size={14} /> {syncMessage}
              </span>
            )}
            <button type="button" className="btn btn-sm" onClick={handleExportJson}>
              <Download size={14} /> Export JSON
            </button>
          </div>
        </header>

        <main className="admin-content">
          {/* ---------------- 1. OVERVIEW ---------------- */}
          {activeTab === 'overview' && (
            <>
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
                  <strong>Rojel Nigeria Limited</strong> landing page. Ready-to-deploy schemas and
                  edge API code for <strong>Cloudflare D1</strong> and{' '}
                  <strong>Supabase (Auth + Postgres + Storage)</strong> are already wired in.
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
                  <button type="button" className="btn btn-sm" onClick={() => setActiveTab('backend')}>
                    Configure Cloudflare + Supabase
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
                  <label htmlFor="c-email2">Associate Email</label>
                  <input
                    id="c-email2"
                    className="neo-input"
                    value={companyDraft.associateEmail}
                    onChange={(e) => setCompanyDraft({ ...companyDraft, associateEmail: e.target.value })}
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
              <form className="admin-card is-butter" onSubmit={handleAddProject}>
                <h2 style={{ fontFamily: 'var(--font-display)', margin: 0, fontSize: 22 }}>
                  Add New Project to Horizontal Reel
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
                    <label htmlFor="np-cad">CAD Graphic Fallback (if no photo URL)</label>
                    <select
                      id="np-cad"
                      className="neo-select"
                      value={newProj.cadType}
                      onChange={(e) => setNewProj({ ...newProj, cadType: e.target.value })}
                    >
                      <option value="bridge">Highway &amp; Bridge Elevation</option>
                      <option value="oilpad">Swamp Drilling Pad &amp; Reservoir</option>
                      <option value="marine">Offshore Steel &amp; Flow-Lines</option>
                      <option value="factory">Industrial Factory &amp; High-Rise</option>
                      <option value="waste">Waste Treatment Plant</option>
                      <option value="hydraulic">Retaining Dam &amp; Hydraulics</option>
                    </select>
                  </div>
                </div>
                <div className="neo-field">
                  <label htmlFor="np-img">Site Photo URL (Optional — Supabase Storage or HTTPS URL)</label>
                  <input
                    id="np-img"
                    className="neo-input"
                    placeholder="https://... (leave blank to use Rojel CAD schematic)"
                    value={newProj.imageUrl}
                    onChange={(e) => setNewProj({ ...newProj, imageUrl: e.target.value })}
                  />
                </div>
                <div className="neo-field">
                  <label htmlFor="np-specs">Technical Scope &amp; Deliverables</label>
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
                  <button type="submit" className="btn btn-dark btn-sm">
                    <Plus size={15} /> Publish Project to Live Reel
                  </button>
                </div>
              </form>

              <div className="admin-card">
                <h3 style={{ fontFamily: 'var(--font-display)', margin: 0, fontSize: 20 }}>
                  Published Reel Projects ({content.projects.length})
                </h3>
                {content.projects.map((p) => (
                  <div key={p.id} className="admin-row-item">
                    <div>
                      <span className="mono-tag is-paper" style={{ padding: '3px 8px', fontSize: 10, marginRight: 8 }}>
                        {p.tag} • {p.terrain}
                      </span>
                      <div style={{ fontWeight: 800, fontSize: 16, marginTop: 6 }}>{p.title}</div>
                      <div style={{ fontSize: 13.5, color: 'var(--muted)', marginTop: 4 }}>{p.specs}</div>
                    </div>
                    <button type="button" className="btn btn-sm" onClick={() => handleDeleteProject(p.id)}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </>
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

                {content.offices.map((o) => (
                  <div key={o.id} className="admin-row-item">
                    <div>
                      <span className="mono-tag" style={{ padding: '3px 8px', fontSize: 10 }}>
                        {o.tag}
                      </span>
                      <div style={{ fontWeight: 800, fontSize: 16, marginTop: 6 }}>{o.city}</div>
                      <div style={{ fontSize: 13.5, color: 'var(--muted)' }}>{o.address}</div>
                      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 12, marginTop: 4 }}>
                        {o.phones.join(' • ')}
                      </div>
                    </div>
                    {!o.featured && (
                      <button type="button" className="btn btn-sm" onClick={() => handleDeleteOffice(o.id)}>
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                ))}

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
                {content.faqs.map((f, idx) => (
                  <div key={idx} className="admin-row-item">
                    <div>
                      <div style={{ fontWeight: 800, fontSize: 15 }}>{f.q}</div>
                      <div style={{ fontSize: 13.5, color: 'var(--muted)', marginTop: 4 }}>{f.a}</div>
                    </div>
                    <button type="button" className="btn btn-sm" onClick={() => handleDeleteFaq(idx)}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* ---------------- 7. PROJECT INQUIRIES INBOX ---------------- */}
          {activeTab === 'inquiries' && (
            <div className="admin-card">
              <h2 style={{ fontFamily: 'var(--font-display)', margin: 0, fontSize: 24 }}>
                Incoming Project Briefs &amp; Tender Inquiries ({inquiries.length})
              </h2>
              <p style={{ margin: 0, fontSize: 14, color: 'var(--muted)' }}>
                Submissions from the landing page’s Interactive Project Brief Builder land here
                automatically (and sync to Cloudflare D1 + Supabase Postgres once keys are added).
              </p>

              {inquiries.map((inq) => (
                <div key={inq.id} className="admin-row-item" style={{ flexWrap: 'wrap' }}>
                  <div style={{ flex: '1 1 360px' }}>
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

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 168 }}>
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
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ---------------- 8. PLANNED / UNCONFIRMED MODULES ---------------- */}
          {activeTab === 'modules' && (
            <div className="admin-card">
              <h2 style={{ fontFamily: 'var(--font-display)', margin: 0, fontSize: 24 }}>
                Modular Feature Flags &amp; Unconfirmed Roadmap
              </h2>
              <p style={{ margin: 0, fontSize: 14, color: 'var(--muted)' }}>
                Toggle upcoming admin modules as requirements are confirmed. Each slot is already
                architected to plug into Cloudflare D1 and Supabase without refactoring.
              </p>

              {PLANNED_MODULES.map((mod) => {
                const isOn = Boolean(content.featureFlags?.[mod.key]);
                return (
                  <div key={mod.key} className="admin-row-item">
                    <div>
                      <span className="mono-tag is-paper" style={{ padding: '3px 8px', fontSize: 10 }}>
                        {mod.stack}
                      </span>
                      <div style={{ fontWeight: 800, fontSize: 16, marginTop: 6 }}>{mod.title}</div>
                      <div style={{ fontSize: 13.5, color: 'var(--muted)', marginTop: 4 }}>{mod.desc}</div>
                    </div>
                    <div className="toggle-switch" onClick={() => toggleFlag(mod.key)}>
                      <div className={`toggle-track ${isOn ? 'is-on' : ''}`}>
                        <div className="toggle-knob" />
                      </div>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700 }}>
                        {isOn ? 'STAGED' : 'OFF'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* ---------------- 9. CLOUDFLARE D1 + SUPABASE SETUP ---------------- */}
          {activeTab === 'backend' && (
            <>
              <div className="admin-form-grid">
                <div className="admin-card">
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span className="mono-tag">
                      <Cloud size={13} /> CLOUDFLARE D1 + WORKERS
                    </span>
                    <span
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: 11,
                        fontWeight: 700,
                        color: backendStatus.cloudflareConfigured ? '#059669' : '#B45309',
                      }}
                    >
                      {backendStatus.cloudflareConfigured ? '● CONNECTED' : '○ READY TO CONNECT'}
                    </span>
                  </div>
                  <p style={{ margin: 0, fontSize: 14, color: 'var(--muted)' }}>
                    Edge SQLite database for ultra-fast public site reads (`GET /api/site-content`)
                    and authenticated admin updates. Files already generated in your repo:
                  </p>
                  <code style={{ fontSize: 12, background: '#F4F4F5', padding: 12, borderRadius: 10, display: 'block' }}>
                    wrangler.jsonc{'\n'}
                    cloudflare/schema.sql{'\n'}
                    cloudflare/worker.js
                  </code>
                </div>

                <div className="admin-card">
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span className="mono-tag is-dark">
                      <Database size={13} /> SUPABASE AUTH + POSTGRES
                    </span>
                    <span
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: 11,
                        fontWeight: 700,
                        color: backendStatus.supabaseConfigured ? '#059669' : '#B45309',
                      }}
                    >
                      {backendStatus.supabaseConfigured ? '● CONNECTED' : '○ READY TO CONNECT'}
                    </span>
                  </div>
                  <p style={{ margin: 0, fontSize: 14, color: 'var(--muted)' }}>
                    Handles Admin Authentication (JWT), Postgres relational mirror with Row-Level
                    Security (RLS), and `rojel-media` Storage bucket for site photography &amp; PDFs:
                  </p>
                  <code style={{ fontSize: 12, background: '#F4F4F5', padding: 12, borderRadius: 10, display: 'block' }}>
                    supabase/schema.sql{'\n'}
                    src/lib/dataService.js{'\n'}
                    .env.example
                  </code>
                </div>
              </div>

              <div className="admin-card is-dark">
                <h3 style={{ fontFamily: 'var(--font-display)', margin: 0, fontSize: 20, color: '#F5C400' }}>
                  Quick Activation (.env.local)
                </h3>
                <pre
                  style={{
                    margin: 0,
                    fontSize: 12.5,
                    fontFamily: 'var(--font-mono)',
                    color: '#E4E4E7',
                    overflowX: 'auto',
                  }}
                >
{`VITE_CLOUDFLARE_API_URL=https://rojel-nigeria-api.<your-subdomain>.workers.dev
VITE_SUPABASE_URL=https://<your-project>.supabase.co
VITE_SUPABASE_ANON_KEY=<your-supabase-anon-key>`}
                </pre>
                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                  <button type="button" className="btn btn-gold btn-sm" onClick={handleExportJson}>
                    <Download size={14} /> Export Current CMS JSON
                  </button>
                  <button type="button" className="btn btn-sm" onClick={resetToDefaults}>
                    <RotateCcw size={14} /> Reset Local Preview to Defaults
                  </button>
                </div>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
