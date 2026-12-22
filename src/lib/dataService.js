import { createClient } from '@supabase/supabase-js';
import {
  ALL_17_COMPETENCES,
  COMPANY,
  EPC_ROADMAP,
  FAQS,
  FLAGSHIP_TERRAIN_CARDS,
  MD_INTRODUCTION,
  REEL_PROJECTS,
  REGIONAL_OFFICES,
  SERVICE_PILLARS,
  TRIPARTITE_DIVISIONS,
  VISION_MISSION,
} from '../data/rojelData';
import { PAST_PROJECTS_GALLERY } from '../data/galleryData';

const STORAGE_KEY_CONTENT = 'rojel_cms_site_content_v4';
const STORAGE_KEY_INQUIRIES = 'rojel_cms_inquiries_v1';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL?.trim() || '';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() || '';
const CLOUDFLARE_API_URL = (import.meta.env.VITE_CLOUDFLARE_API_URL?.trim() || '').replace(/\/$/, '');

export const supabase =
  SUPABASE_URL && SUPABASE_ANON_KEY
    ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
    : null;

export const BACKEND_STATUS = {
  cloudflareConfigured: Boolean(CLOUDFLARE_API_URL),
  cloudflareUrl: CLOUDFLARE_API_URL,
  supabaseConfigured: Boolean(supabase),
  supabaseUrl: SUPABASE_URL,
  cloudConnected: Boolean(CLOUDFLARE_API_URL || supabase),
  activeMode:
    CLOUDFLARE_API_URL || supabase ? 'Live Cloud Sync' : 'Local Preview Mode',
};

export function getDefaultSiteContent() {
  return {
    company: {
      shortName: COMPANY.shortName,
      fullName: COMPANY.fullName,
      foundedYear: COMPANY.foundedYear,
      tagline: COMPANY.tagline,
      specialization: COMPANY.specialization,
      heroWordmark: 'ROJEL',
      heroSubtitle:
        'Serving states, federal government, multinational oil & gas industries, and private clients since 1992 across civil, roads, building, mechanical & electrical engineering, manufacturing, and supply.',
      primaryPhone: COMPANY.primaryPhone,
      primaryPhoneFormatted: COMPANY.primaryPhoneFormatted,
      primaryEmail: COMPANY.primaryEmail,
      headOfficeAddress: COMPANY.headOfficeAddress,
    },
    marqueeDark: [
      'Civil Works & Design',
      'Road & Bridge Construction',
      'Swamp Oil Drilling Pads',
      'Shoreline Protection & Dredging',
      'Structural Steel Fabrication',
      'Turnkey EPC Contracts',
    ],
    marqueeGold: [
      'Rojel Nigeria Limited',
      'Engineers • Manufacturers • Merchants',
      'Major Construction Works & Engineering',
      'Enugu • Port Harcourt • Abuja',
      'Built to Endure',
    ],
    leadership: COMPANY.leadership,
    visionMission: VISION_MISSION,
    mdIntroduction: MD_INTRODUCTION,
    tripartiteDivisions: TRIPARTITE_DIVISIONS,
    flagshipCards: FLAGSHIP_TERRAIN_CARDS,
    servicePillars: SERVICE_PILLARS,
    competences: ALL_17_COMPETENCES,
    reelSection: {
      heading: 'Built for high-stakes sites.',
      subtitle:
        'Scroll through Rojel Nigeria Limited’s completed roads, institutional buildings, and heavy equipment facilities. Click any card to view the full uncropped photo & specs.',
    },
    projects: REEL_PROJECTS.filter((p) => p.type === 'card'),
    gallery: PAST_PROJECTS_GALLERY,
    roadmap: EPC_ROADMAP,
    offices: REGIONAL_OFFICES,
    faqs: FAQS,
    featureFlags: {
      showPortHarcourtAndAbuja: true,
      enablePublicBriefInbox: true,
      enableClientPortalModule: false,
      enableEquipmentFleetModule: false,
      enableDocumentVaultModule: false,
      enableCareersModule: false,
      enableNewsBlogModule: false,
    },
    updatedAt: new Date().toISOString(),
  };
}

export function getDefaultInquiries() {
  return [
    {
      id: 'inq-seed-1',
      name: 'Engr. Emeka Nwosu',
      org: 'South-East Infrastructure Agency',
      contact: 'e.nwosu@infrastructure.ng',
      discipline: 'Bridge Construction',
      terrain: 'Onshore',
      hub: 'Enugu (HQ)',
      notes: 'Requesting pre-qualification documents and technical proposal for dual-span concrete bridge.',
      status: 'New',
      createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    },
    {
      id: 'inq-seed-2',
      name: 'Chidi Obioma',
      org: 'Delta Upstream Partners',
      contact: '+234 803 555 0194',
      discipline: 'Land and swamp oil Drilling Location Preparation',
      terrain: 'Swamp / Delta',
      hub: 'Port Harcourt',
      notes: 'Swamp rig pad stabilization, waste pit lining, and overhead storage tank civil works.',
      status: 'Reviewing',
      createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    },
  ];
}

const CLOUDFLARE_MEDIA_CDN = 'https://rojel-media.pages.dev';

function normalizeAssetUrl(url) {
  if (!url || typeof url !== 'string') return url;
  // Leave absolute external URLs (e.g., Cloudflare CDN or Admin Supabase Storage uploads) and data URIs untouched
  if (/^(https?:|data:|blob:)/i.test(url)) return url;
  // Strip any legacy GitHub Pages prefix or leading slash
  const cleaned = url.replace(/^\/rojel-nigeria-website\//i, '').replace(/^\/+/, '');
  // Serve all /images/* directly from Cloudflare's global Edge CDN (<1s load worldwide!)
  if (cleaned.startsWith('images/')) {
    return `${CLOUDFLARE_MEDIA_CDN}/${cleaned}`;
  }
  const base = import.meta.env.BASE_URL || '/';
  return `${base}${cleaned}`;
}

function normalizeImageList(items) {
  if (!Array.isArray(items)) return items;
  return items.map((item) =>
    item && typeof item === 'object' && item.imageUrl
      ? { ...item, imageUrl: normalizeAssetUrl(item.imageUrl) }
      : item
  );
}

function mergeWithDefaults(remote) {
  const defaults = getDefaultSiteContent();
  if (!remote || typeof remote !== 'object') return defaults;
  return {
    ...defaults,
    ...remote,
    flagshipCards: normalizeImageList(
      Array.isArray(remote.flagshipCards) && remote.flagshipCards.length > 0
        ? remote.flagshipCards
        : defaults.flagshipCards
    ),
    projects: normalizeImageList(
      Array.isArray(remote.projects) && remote.projects.length > 0
        ? remote.projects
        : defaults.projects
    ),
    gallery: normalizeImageList(
      Array.isArray(remote.gallery) && remote.gallery.length > 0
        ? remote.gallery
        : defaults.gallery
    ),
    company: {
      ...defaults.company,
      ...(remote.company || {}),
    },
    visionMission: {
      ...defaults.visionMission,
      ...(remote.visionMission || {}),
      mission: {
        ...defaults.visionMission.mission,
        ...(remote.visionMission?.mission || {}),
      },
      vision: {
        ...defaults.visionMission.vision,
        ...(remote.visionMission?.vision || {}),
      },
    },
    mdIntroduction: {
      ...defaults.mdIntroduction,
      ...(remote.mdIntroduction || {}),
    },
    tripartiteDivisions:
      Array.isArray(remote.tripartiteDivisions) && remote.tripartiteDivisions.length > 0
        ? remote.tripartiteDivisions
        : defaults.tripartiteDivisions,
  };
}

/* ---------------- READ / WRITE SITE CONTENT ---------------- */
export async function fetchSiteContent() {
  // 1. Prefer Cloudflare D1 Edge API for ultra-fast public reads when configured
  if (CLOUDFLARE_API_URL) {
    try {
      const res = await fetch(`${CLOUDFLARE_API_URL}/api/site-content`);
      if (res.ok) {
        const json = await res.json();
        if (json?.content) return mergeWithDefaults(json.content);
      }
    } catch {
      // Fall through to Supabase / local cache
    }
  }

  // 2. Fallback to Supabase Postgres when configured
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('site_content')
        .select('payload')
        .eq('slug', 'main')
        .maybeSingle();
      if (!error && data?.payload) {
        return mergeWithDefaults(data.payload);
      }
    } catch {
      // Fall through to local storage
    }
  }

  // 3. Instant Local Live Mode
  try {
    const raw = localStorage.getItem(STORAGE_KEY_CONTENT);
    if (raw) {
      return mergeWithDefaults(JSON.parse(raw));
    }
  } catch {
    // ignore corrupted local storage
  }
  return getDefaultSiteContent();
}

export async function saveSiteContent(nextContent, accessToken = null) {
  const stamped = { ...nextContent, updatedAt: new Date().toISOString() };
  const results = { local: false, cloudflare: 'skipped', supabase: 'skipped' };

  // Always update local cache so UI updates instantaneously
  try {
    localStorage.setItem(STORAGE_KEY_CONTENT, JSON.stringify(stamped));
    results.local = true;
  } catch {
    results.local = false;
  }

  // Sync to Cloudflare D1 Worker API if configured
  if (CLOUDFLARE_API_URL) {
    try {
      const headers = { 'Content-Type': 'application/json' };
      if (accessToken) headers.Authorization = `Bearer ${accessToken}`;
      const res = await fetch(`${CLOUDFLARE_API_URL}/api/site-content`, {
        method: 'PUT',
        headers,
        body: JSON.stringify({ content: stamped }),
      });
      results.cloudflare = res.ok ? 'synced' : `error (${res.status})`;
    } catch {
      results.cloudflare = 'offline';
    }
  }

  // Sync to Supabase Postgres if configured
  if (supabase) {
    try {
      const { error } = await supabase
        .from('site_content')
        .upsert({ slug: 'main', payload: stamped, updated_at: stamped.updatedAt }, { onConflict: 'slug' });
      results.supabase = error ? `error (${error.message})` : 'synced';
    } catch {
      results.supabase = 'offline';
    }
  }

  return { content: stamped, results };
}

/* ---------------- PROJECT INQUIRIES / BRIEF INBOX ---------------- */
export async function fetchInquiries(accessToken = null) {
  if (CLOUDFLARE_API_URL) {
    try {
      const headers = accessToken ? { Authorization: `Bearer ${accessToken}` } : {};
      const res = await fetch(`${CLOUDFLARE_API_URL}/api/inquiries`, { headers });
      if (res.ok) {
        const json = await res.json();
        if (Array.isArray(json?.inquiries)) return json.inquiries;
      }
    } catch {
      // fall through
    }
  }

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('project_inquiries')
        .select('*')
        .order('created_at', { ascending: false });
      if (!error && Array.isArray(data)) {
        return data.map((row) => ({
          id: row.id,
          name: row.client_name,
          org: row.organization,
          contact: row.contact_info,
          discipline: row.discipline,
          terrain: row.terrain,
          hub: row.preferred_hub,
          notes: row.notes,
          status: row.status || 'New',
          createdAt: row.created_at,
        }));
      }
    } catch {
      // fall through
    }
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY_INQUIRIES);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  const seeded = getDefaultInquiries();
  try {
    localStorage.setItem(STORAGE_KEY_INQUIRIES, JSON.stringify(seeded));
  } catch {
    // ignore
  }
  return seeded;
}

export async function createInquiry(entry) {
  const newItem = {
    id: `inq-${Date.now()}`,
    name: entry.name || 'Unnamed Client',
    org: entry.org || 'Independent / Organization',
    contact: entry.contact || '',
    discipline: entry.discipline || 'EPC Contract Services',
    terrain: entry.terrain || 'Onshore',
    hub: entry.hub || 'Enugu (HQ)',
    notes: entry.notes || '',
    status: 'New',
    createdAt: new Date().toISOString(),
  };

  // Persist locally
  try {
    const current = JSON.parse(localStorage.getItem(STORAGE_KEY_INQUIRIES) || 'null') || getDefaultInquiries();
    const updated = [newItem, ...current];
    localStorage.setItem(STORAGE_KEY_INQUIRIES, JSON.stringify(updated));
  } catch {
    // ignore
  }

  // Send to Cloudflare D1 Worker API if configured
  if (CLOUDFLARE_API_URL) {
    try {
      await fetch(`${CLOUDFLARE_API_URL}/api/inquiries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newItem),
      });
    } catch {
      // ignore
    }
  }

  // Send to Supabase Postgres if configured
  if (supabase) {
    try {
      await supabase.from('project_inquiries').insert({
        client_name: newItem.name,
        organization: newItem.org,
        contact_info: newItem.contact,
        discipline: newItem.discipline,
        terrain: newItem.terrain,
        preferred_hub: newItem.hub,
        notes: newItem.notes,
        status: newItem.status,
      });
    } catch {
      // ignore
    }
  }

  return newItem;
}

export async function updateInquiryStatus(id, status, accessToken = null) {
  try {
    const current = JSON.parse(localStorage.getItem(STORAGE_KEY_INQUIRIES) || '[]');
    const updated = current.map((it) => (it.id === id ? { ...it, status } : it));
    localStorage.setItem(STORAGE_KEY_INQUIRIES, JSON.stringify(updated));
  } catch {
    // ignore
  }

  if (CLOUDFLARE_API_URL) {
    try {
      const headers = { 'Content-Type': 'application/json' };
      if (accessToken) headers.Authorization = `Bearer ${accessToken}`;
      await fetch(`${CLOUDFLARE_API_URL}/api/inquiries/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify({ status }),
      });
    } catch {
      // ignore
    }
  }

  if (supabase) {
    try {
      await supabase.from('project_inquiries').update({ status }).eq('id', id);
    } catch {
      // ignore
    }
  }
}

export async function replyToInquiryApi(id, { message, subject }, accessToken) {
  if (!CLOUDFLARE_API_URL) throw new Error('Email service is not connected.');
  const res = await fetch(`${CLOUDFLARE_API_URL}/api/inquiries/${encodeURIComponent(id)}/reply`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
    },
    body: JSON.stringify({ message, subject }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Could not send reply email.');
  return data;
}

export async function deleteInquiryApi(id, accessToken = null) {
  try {
    const current = JSON.parse(localStorage.getItem(STORAGE_KEY_INQUIRIES) || '[]');
    const filtered = current.filter((it) => it.id !== id);
    localStorage.setItem(STORAGE_KEY_INQUIRIES, JSON.stringify(filtered));
  } catch {
    // ignore
  }

  if (CLOUDFLARE_API_URL) {
    const headers = accessToken ? { Authorization: `Bearer ${accessToken}` } : {};
    const res = await fetch(`${CLOUDFLARE_API_URL}/api/inquiries/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers,
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || 'Could not delete consultation.');
    }
  }

  if (supabase) {
    try {
      await supabase.from('project_inquiries').delete().eq('id', id);
    } catch {
      // ignore
    }
  }
}

export function resetLocalCms() {
  localStorage.removeItem(STORAGE_KEY_CONTENT);
  return getDefaultSiteContent();
}

/* ---------------- ADMIN AUTH, 6-DIGIT OTP, ADMINS & EMAILS ---------------- */
export async function loginAdminApi(email, password) {
  if (!CLOUDFLARE_API_URL) {
    throw new Error('Backend service is unavailable.');
  }
  const res = await fetch(`${CLOUDFLARE_API_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Sign-in failed. Please check your credentials.');
  }
  return data;
}

export async function verifyAdminOtpApi(email, code) {
  const res = await fetch(`${CLOUDFLARE_API_URL}/api/auth/verify-otp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, code }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Invalid or expired verification code.');
  }
  return data;
}

export async function resendAdminOtpApi(email) {
  const res = await fetch(`${CLOUDFLARE_API_URL}/api/auth/resend-otp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Could not resend verification code.');
  }
  return data;
}

export async function logoutAdminApi(token) {
  if (!CLOUDFLARE_API_URL || !token) return;
  try {
    await fetch(`${CLOUDFLARE_API_URL}/api/auth/logout`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
  } catch {
    // ignore
  }
}

export async function fetchAdminsApi(token) {
  if (!CLOUDFLARE_API_URL || !token) return [];
  const res = await fetch(`${CLOUDFLARE_API_URL}/api/admins`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Could not load admin accounts');
  return data.admins || [];
}

export async function createAdminApi(payload, token) {
  const res = await fetch(`${CLOUDFLARE_API_URL}/api/admins`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Could not create admin account');
  return data;
}

export async function deleteAdminApi(id, token) {
  const res = await fetch(`${CLOUDFLARE_API_URL}/api/admins/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Could not remove admin account');
  return data;
}

export async function fetchEmailLogsApi(token) {
  if (!CLOUDFLARE_API_URL || !token) return { logs: [], emailConfigured: false };
  const res = await fetch(`${CLOUDFLARE_API_URL}/api/emails/logs`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) return { logs: [], emailConfigured: false };
  return { logs: data.logs || [], emailConfigured: Boolean(data.emailConfigured) };
}

export async function sendTestEmailApi({ to, template }, token) {
  const res = await fetch(`${CLOUDFLARE_API_URL}/api/emails/test`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ to, template }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.providerInfo || data.error || 'Email delivery failed');
  }
  return data;
}

/* ---------------- NEWSLETTER SUBSCRIBERS & BROADCASTS ---------------- */
export async function subscribeNewsletterApi({ email, name }) {
  if (!CLOUDFLARE_API_URL) {
    return { ok: true, email, name };
  }
  const res = await fetch(`${CLOUDFLARE_API_URL}/api/newsletter/subscribe`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, name }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Could not subscribe right now.');
  return data;
}

export async function fetchNewsletterSubscribersApi(token) {
  if (!CLOUDFLARE_API_URL || !token) return [];
  const res = await fetch(`${CLOUDFLARE_API_URL}/api/newsletter/subscribers`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Could not load subscribers.');
  return data.subscribers || [];
}

export async function deleteNewsletterSubscriberApi(id, token) {
  const res = await fetch(
    `${CLOUDFLARE_API_URL}/api/newsletter/subscribers/${encodeURIComponent(id)}`,
    {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Could not remove subscriber.');
  return data;
}

export async function sendNewsletterBroadcastApi(payload, token) {
  const res = await fetch(`${CLOUDFLARE_API_URL}/api/newsletter/broadcast`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Could not send newsletter broadcast.');
  return data;
}

/* ---------------- ADMIN WEB PUSH NOTIFICATIONS ---------------- */
export async function savePushSubscriptionApi(subscription, token) {
  if (!CLOUDFLARE_API_URL || !token || !subscription?.endpoint) return { ok: false };
  const res = await fetch(`${CLOUDFLARE_API_URL}/api/push/subscribe`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ subscription }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Could not save push subscription.');
  return data;
}

export async function sendTestPushApi(token) {
  const res = await fetch(`${CLOUDFLARE_API_URL}/api/push/test`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Could not send test push.');
  return data;
}

/* ---------------- UPLOAD PROJECT IMAGE TO CLOUD STORAGE ---------------- */
export async function uploadProjectImage(file) {
  if (!file) throw new Error('No file selected');
  const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
  const safeName = `projects/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  if (supabase) {
    try {
      const { error } = await supabase.storage
        .from('rojel-media')
        .upload(safeName, file, { cacheControl: '3600', upsert: false });
      if (!error) {
        const { data } = supabase.storage.from('rojel-media').getPublicUrl(safeName);
        if (data?.publicUrl) return data.publicUrl;
      }
    } catch {
      // Fall through to compressed data URL fallback
    }
  }

  // Fallback: compress to a lightweight JPEG data URL for instant preview
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxW = 1200;
        const scale = img.width > maxW ? maxW / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = () => resolve(String(reader.result));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Could not read image file'));
    reader.readAsDataURL(file);
  });
}
