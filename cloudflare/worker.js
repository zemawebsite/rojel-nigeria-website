/**
 * Rojel Nigeria Limited — Edge API (D1 + Auth + 6-Digit OTP + Branded Emails)
 *
 * Public endpoints:
 *   GET  /api/site-content
 *   POST /api/inquiries              (stores inquiry + sends branded quote emails)
 *   POST /api/auth/login             (admin@rojelnigeria.com bypasses OTP; all other admins get 6-digit 5-min OTP)
 *   POST /api/auth/verify-otp        (verifies 6-digit OTP & issues session token)
 *   POST /api/auth/resend-otp        (resends fresh 6-digit 5-min OTP)
 *   POST /api/auth/logout
 *
 * Admin protected endpoints (Bearer session token or Supabase JWT):
 *   PUT    /api/site-content
 *   GET    /api/inquiries
 *   PATCH  /api/inquiries/:id
 *   GET    /api/admins
 *   POST   /api/admins
 *   DELETE /api/admins/:id
 *   GET    /api/emails/logs
 *   POST   /api/emails/test
 */

import {
  buildAdminWelcomeEmail,
  buildOtpEmail,
  buildQuoteClientEmail,
  buildQuoteTeamAlertEmail,
} from './emailTemplates.js';

const BYPASS_ADMIN_EMAIL = 'admin@rojelnigeria.com';
const OTP_TTL_MS = 5 * 60 * 1000; // Strictly 5 minutes
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
const PORTAL_URL = 'https://zemawebsite.github.io/rojel-nigeria-website/admin';

function corsHeaders(env) {
  return {
    'Access-Control-Allow-Origin': env.ALLOWED_ORIGIN || '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  };
}

function jsonResponse(data, status, env) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      ...corsHeaders(env),
    },
  });
}

/* ---------------- CRYPTO HELPERS (WEB CRYPTO API) ---------------- */
function toHex(buf) {
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function randomHex(bytes = 32) {
  const arr = new Uint8Array(bytes);
  crypto.getRandomValues(arr);
  return toHex(arr);
}

function generateSixDigitOtp() {
  const arr = new Uint32Array(1);
  crypto.getRandomValues(arr);
  return String(100000 + (arr[0] % 900000));
}

async function sha256Hex(text) {
  const data = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return toHex(digest);
}

async function hashPassword(password, saltHex) {
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, [
    'deriveBits',
  ]);
  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: enc.encode(saltHex),
      iterations: 100000,
      hash: 'SHA-256',
    },
    keyMaterial,
    256
  );
  return toHex(bits);
}

/* ---------------- EMAIL DELIVERY ENGINE ---------------- */
async function sendBrandedEmail(env, { to, subject, html, template }) {
  const id = `eml-${crypto.randomUUID()}`;
  const now = new Date().toISOString();
  const recipient = String(to || '').trim();
  const fromEmail = env.EMAIL_FROM || 'Rojel Nigeria Limited <onboarding@resend.dev>';

  if (!recipient || !recipient.includes('@')) {
    return { ok: false, status: 'skipped', reason: 'Invalid recipient email' };
  }

  let status = 'not_configured';
  let providerInfo = 'No mail provider secret configured yet';

  try {
    if (env.RESEND_API_KEY) {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${env.RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [recipient],
          subject,
          html,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        status = 'sent';
        providerInfo = data.id ? `delivered (${data.id})` : 'delivered';
      } else {
        status = 'failed';
        providerInfo = data.message || `HTTP ${res.status}`;
      }
    } else if (env.BREVO_API_KEY) {
      const senderEmail = env.EMAIL_FROM_ADDRESS || 'rojelnigeria@gmail.com';
      const senderName = env.EMAIL_FROM_NAME || 'Rojel Nigeria Limited';
      const res = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
          'api-key': env.BREVO_API_KEY,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sender: { name: senderName, email: senderEmail },
          to: [{ email: recipient }],
          subject,
          htmlContent: html,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        status = 'sent';
        providerInfo = data.messageId ? `delivered (${data.messageId})` : 'delivered';
      } else {
        status = 'failed';
        providerInfo = data.message || `HTTP ${res.status}`;
      }
    } else if (env.EMAIL_WEBHOOK_URL) {
      const res = await fetch(env.EMAIL_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          secret: env.EMAIL_WEBHOOK_SECRET || '',
          to: recipient,
          subject,
          html,
        }),
      });
      if (res.ok) {
        status = 'sent';
        providerInfo = 'delivered via mail relay';
      } else {
        status = 'failed';
        providerInfo = `HTTP ${res.status}`;
      }
    }
  } catch (err) {
    status = 'failed';
    providerInfo = err?.message || 'Network error';
  }

  // Persist audit log in D1
  try {
    await env.DB.prepare(
      'INSERT INTO email_logs (id, recipient, template, subject, status, provider_info, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
    )
      .bind(id, recipient, template, subject, status, String(providerInfo).slice(0, 240), now)
      .run();
  } catch {
    // ignore log write errors
  }

  return { ok: status === 'sent', status, providerInfo, id };
}

/* ---------------- AUTH VERIFICATION ---------------- */
async function createAdminSession(env, { email, fullName, role }) {
  const token = randomHex(32);
  const now = new Date();
  const expires = new Date(now.getTime() + SESSION_TTL_MS).toISOString();
  await env.DB.prepare(
    'INSERT INTO admin_sessions (token, email, full_name, role, expires_at, created_at) VALUES (?, ?, ?, ?, ?, ?)'
  )
    .bind(token, email.toLowerCase(), fullName || 'Administrator', role || 'Administrator', expires, now.toISOString())
    .run();
  return { token, expiresAt: expires };
}

async function verifyAdminAuth(request, env) {
  const auth = request.headers.get('Authorization') || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  if (!token) return null;

  // 1. Check D1 admin_sessions first (covers both OTP-verified admins and primary bypass admin)
  try {
    const sess = await env.DB.prepare(
      'SELECT email, full_name, role, expires_at FROM admin_sessions WHERE token = ?'
    )
      .bind(token)
      .first();
    if (sess && new Date(sess.expires_at).getTime() > Date.now()) {
      return { email: sess.email, fullName: sess.full_name, role: sess.role };
    }
  } catch {
    // fall through
  }

  // 2. Fallback: verify Supabase Auth JWT when configured
  if (env.SUPABASE_URL && env.SUPABASE_ANON_KEY) {
    try {
      const res = await fetch(`${env.SUPABASE_URL}/auth/v1/user`, {
        headers: {
          Authorization: `Bearer ${token}`,
          apikey: env.SUPABASE_ANON_KEY,
        },
      });
      if (res.ok) {
        const user = await res.json();
        if (user?.email) {
          return { email: user.email.toLowerCase(), fullName: 'Administrator', role: 'Administrator' };
        }
      }
    } catch {
      // ignore
    }
  }

  return null;
}

async function verifySupabasePassword(env, email, password) {
  if (!env.SUPABASE_URL || !env.SUPABASE_ANON_KEY) return false;
  try {
    const res = await fetch(`${env.SUPABASE_URL}/auth/v1/token?grant_type=password`, {
      method: 'POST',
      headers: {
        apikey: env.SUPABASE_ANON_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

async function issueAndSendOtp(env, { email, fullName }) {
  const normalized = email.toLowerCase().trim();
  const otp = generateSixDigitOtp();
  const codeHash = await sha256Hex(`${normalized}:${otp}`);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + OTP_TTL_MS).toISOString();

  // Invalidate any previous unused OTPs for this email
  await env.DB.prepare('UPDATE admin_otp_codes SET used = 1 WHERE email = ? AND used = 0')
    .bind(normalized)
    .run();

  await env.DB.prepare(
    'INSERT INTO admin_otp_codes (id, email, code_hash, purpose, expires_at, used, created_at) VALUES (?, ?, ?, ?, ?, 0, ?)'
  )
    .bind(`otp-${crypto.randomUUID()}`, normalized, codeHash, 'login', expiresAt, now.toISOString())
    .run();

  const { subject, html } = buildOtpEmail({
    name: fullName || normalized.split('@')[0],
    otp,
    expiresMinutes: 5,
  });

  const mailResult = await sendBrandedEmail(env, {
    to: normalized,
    subject,
    html,
    template: 'otp',
  });

  return { expiresAt, mailResult };
}

function extractEmail(text) {
  const match = String(text || '').match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
  return match ? match[0].toLowerCase() : null;
}

/* ---------------- MAIN ROUTER ---------------- */
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const { pathname } = url;

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(env) });
    }

    try {
      /* ============ AUTH: LOGIN (BYPASS FOR PRIMARY, 6-DIGIT OTP FOR ALL OTHERS) ============ */
      if (pathname === '/api/auth/login' && request.method === 'POST') {
        const body = await request.json();
        const email = String(body?.email || '').trim().toLowerCase();
        const password = String(body?.password || '');

        if (!email || !password) {
          return jsonResponse({ error: 'Email and password are required.' }, 400, env);
        }

        // 1. Primary temporary bypass account (admin@rojelnigeria.com) — bypasses OTP!
        if (email === BYPASS_ADMIN_EMAIL) {
          const valid = await verifySupabasePassword(env, email, password);
          if (!valid) {
            return jsonResponse({ error: 'Invalid email or password.' }, 401, env);
          }
          const session = await createAdminSession(env, {
            email,
            fullName: 'Primary Administrator',
            role: 'Primary Administrator',
          });
          return jsonResponse(
            {
              ok: true,
              requiresOtp: false,
              token: session.token,
              user: {
                email,
                fullName: 'Primary Administrator',
                role: 'Primary Administrator',
                bypassOtp: true,
              },
            },
            200,
            env
          );
        }

        // 2. All other admins in D1 admin_users — MUST verify 6-digit 5-minute OTP!
        const adminRow = await env.DB.prepare(
          'SELECT id, email, full_name, role, password_hash, password_salt, bypass_otp FROM admin_users WHERE email = ?'
        )
          .bind(email)
          .first();

        if (!adminRow) {
          return jsonResponse({ error: 'Invalid email or password.' }, 401, env);
        }

        const candidateHash = await hashPassword(password, adminRow.password_salt);
        if (candidateHash !== adminRow.password_hash) {
          return jsonResponse({ error: 'Invalid email or password.' }, 401, env);
        }

        // Issue 6-digit 5-minute OTP and send branded email
        const { expiresAt, mailResult } = await issueAndSendOtp(env, {
          email: adminRow.email,
          fullName: adminRow.full_name,
        });

        if (!mailResult.ok) {
          return jsonResponse(
            {
              ok: false,
              requiresOtp: true,
              email: adminRow.email,
              error: `Verification code generated, but email delivery is not active yet (${mailResult.providerInfo}). Please configure the mail sender key.`,
            },
            503,
            env
          );
        }

        return jsonResponse(
          {
            ok: true,
            requiresOtp: true,
            email: adminRow.email,
            expiresAt,
            expiresInSeconds: 300,
            message: `A 6-digit verification code has been sent to ${adminRow.email}. It expires in 5 minutes.`,
          },
          200,
          env
        );
      }

      /* ============ AUTH: VERIFY 6-DIGIT OTP ============ */
      if (pathname === '/api/auth/verify-otp' && request.method === 'POST') {
        const body = await request.json();
        const email = String(body?.email || '').trim().toLowerCase();
        const code = String(body?.code || '').trim().replace(/\s+/g, '');

        if (!email || !/^\d{6}$/.test(code)) {
          return jsonResponse({ error: 'Please enter a valid 6-digit verification code.' }, 400, env);
        }

        const latest = await env.DB.prepare(
          'SELECT id, code_hash, expires_at, used FROM admin_otp_codes WHERE email = ? AND used = 0 ORDER BY created_at DESC LIMIT 1'
        )
          .bind(email)
          .first();

        if (!latest) {
          return jsonResponse({ error: 'No active verification code found. Please request a new code.' }, 401, env);
        }

        if (new Date(latest.expires_at).getTime() < Date.now()) {
          await env.DB.prepare('UPDATE admin_otp_codes SET used = 1 WHERE id = ?').bind(latest.id).run();
          return jsonResponse({ error: 'This verification code has expired (5-minute limit). Please resend a new code.' }, 401, env);
        }

        const expectedHash = await sha256Hex(`${email}:${code}`);
        if (expectedHash !== latest.code_hash) {
          return jsonResponse({ error: 'Incorrect 6-digit verification code.' }, 401, env);
        }

        await env.DB.prepare('UPDATE admin_otp_codes SET used = 1 WHERE id = ?').bind(latest.id).run();

        const adminRow = await env.DB.prepare(
          'SELECT email, full_name, role FROM admin_users WHERE email = ?'
        )
          .bind(email)
          .first();

        const session = await createAdminSession(env, {
          email,
          fullName: adminRow?.full_name || 'Administrator',
          role: adminRow?.role || 'Administrator',
        });

        return jsonResponse(
          {
            ok: true,
            token: session.token,
            user: {
              email,
              fullName: adminRow?.full_name || 'Administrator',
              role: adminRow?.role || 'Administrator',
              bypassOtp: false,
            },
          },
          200,
          env
        );
      }

      /* ============ AUTH: RESEND 6-DIGIT OTP ============ */
      if (pathname === '/api/auth/resend-otp' && request.method === 'POST') {
        const body = await request.json();
        const email = String(body?.email || '').trim().toLowerCase();
        if (!email || email === BYPASS_ADMIN_EMAIL) {
          return jsonResponse({ error: 'Invalid email for OTP resend.' }, 400, env);
        }
        const adminRow = await env.DB.prepare('SELECT email, full_name FROM admin_users WHERE email = ?')
          .bind(email)
          .first();
        if (!adminRow) {
          return jsonResponse({ error: 'Account not found.' }, 404, env);
        }
        const { expiresAt, mailResult } = await issueAndSendOtp(env, {
          email: adminRow.email,
          fullName: adminRow.full_name,
        });
        if (!mailResult.ok) {
          return jsonResponse({ error: `Could not send email (${mailResult.providerInfo}).` }, 503, env);
        }
        return jsonResponse(
          {
            ok: true,
            expiresAt,
            expiresInSeconds: 300,
            message: `A new 6-digit code was sent to ${adminRow.email}.`,
          },
          200,
          env
        );
      }

      /* ============ AUTH: LOGOUT ============ */
      if (pathname === '/api/auth/logout' && request.method === 'POST') {
        const auth = request.headers.get('Authorization') || '';
        const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
        if (token) {
          await env.DB.prepare('DELETE FROM admin_sessions WHERE token = ?').bind(token).run();
        }
        return jsonResponse({ ok: true }, 200, env);
      }

      /* ============ ADMIN MANAGEMENT (LIST / ADD / REMOVE ADMINS) ============ */
      if (pathname === '/api/admins' && request.method === 'GET') {
        const admin = await verifyAdminAuth(request, env);
        if (!admin) return jsonResponse({ error: 'Unauthorized' }, 401, env);

        const { results } = await env.DB.prepare(
          'SELECT id, email, full_name, role, bypass_otp, created_by, created_at FROM admin_users ORDER BY created_at DESC'
        ).all();

        const admins = [
          {
            id: 'primary-bypass',
            email: BYPASS_ADMIN_EMAIL,
            fullName: 'Primary Administrator',
            role: 'Primary Administrator',
            bypassOtp: true,
            isPrimary: true,
            createdBy: 'system',
            createdAt: '2026-12-11T00:00:00.000Z',
          },
          ...(results || []).map((r) => ({
            id: r.id,
            email: r.email,
            fullName: r.full_name,
            role: r.role,
            bypassOtp: Boolean(r.bypass_otp),
            isPrimary: false,
            createdBy: r.created_by,
            createdAt: r.created_at,
          })),
        ];

        return jsonResponse({ admins }, 200, env);
      }

      if (pathname === '/api/admins' && request.method === 'POST') {
        const admin = await verifyAdminAuth(request, env);
        if (!admin) return jsonResponse({ error: 'Unauthorized' }, 401, env);

        const body = await request.json();
        const email = String(body?.email || '').trim().toLowerCase();
        const fullName = String(body?.fullName || '').trim() || 'Admin Staff';
        const role = String(body?.role || '').trim() || 'Administrator';
        const password = String(body?.password || '');

        if (!email || !email.includes('@')) {
          return jsonResponse({ error: 'Please provide a valid email address.' }, 400, env);
        }
        if (email === BYPASS_ADMIN_EMAIL) {
          return jsonResponse({ error: 'That email is reserved for the primary admin account.' }, 400, env);
        }
        if (password.length < 6) {
          return jsonResponse({ error: 'Password must be at least 6 characters.' }, 400, env);
        }

        const existing = await env.DB.prepare('SELECT id FROM admin_users WHERE email = ?')
          .bind(email)
          .first();
        if (existing) {
          return jsonResponse({ error: 'An admin account with this email already exists.' }, 409, env);
        }

        const id = `adm-${crypto.randomUUID()}`;
        const salt = randomHex(16);
        const hash = await hashPassword(password, salt);
        const now = new Date().toISOString();

        await env.DB.prepare(
          `INSERT INTO admin_users (id, email, full_name, role, password_hash, password_salt, bypass_otp, created_by, created_at)
           VALUES (?, ?, ?, ?, ?, ?, 0, ?, ?)`
        )
          .bind(id, email, fullName, role, hash, salt, admin.email, now)
          .run();

        await env.DB.prepare(
          'INSERT INTO admin_audit_log (actor_email, action, target, created_at) VALUES (?, ?, ?, ?)'
        )
          .bind(admin.email, 'CREATE_ADMIN', email, now)
          .run();

        // Send branded Welcome Email to the newly added admin
        const { subject, html } = buildAdminWelcomeEmail({
          name: fullName,
          email,
          role,
          portalUrl: PORTAL_URL,
        });
        const mailResult = await sendBrandedEmail(env, {
          to: email,
          subject,
          html,
          template: 'welcome_admin',
        });

        return jsonResponse(
          {
            ok: true,
            admin: {
              id,
              email,
              fullName,
              role,
              bypassOtp: false,
              isPrimary: false,
              createdBy: admin.email,
              createdAt: now,
            },
            emailStatus: mailResult.status,
          },
          201,
          env
        );
      }

      if (pathname.startsWith('/api/admins/') && request.method === 'DELETE') {
        const admin = await verifyAdminAuth(request, env);
        if (!admin) return jsonResponse({ error: 'Unauthorized' }, 401, env);

        const id = decodeURIComponent(pathname.replace('/api/admins/', ''));
        if (id === 'primary-bypass') {
          return jsonResponse({ error: 'Cannot delete the primary admin account.' }, 400, env);
        }

        const target = await env.DB.prepare('SELECT email FROM admin_users WHERE id = ?').bind(id).first();
        if (!target) return jsonResponse({ error: 'Admin account not found.' }, 404, env);

        await env.DB.prepare('DELETE FROM admin_users WHERE id = ?').bind(id).run();
        await env.DB.prepare('DELETE FROM admin_sessions WHERE email = ?').bind(target.email).run();
        await env.DB.prepare(
          'INSERT INTO admin_audit_log (actor_email, action, target, created_at) VALUES (?, ?, ?, ?)'
        )
          .bind(admin.email, 'DELETE_ADMIN', target.email, new Date().toISOString())
          .run();

        return jsonResponse({ ok: true, id }, 200, env);
      }

      /* ============ EMAIL LOGS & TEST SENDER ============ */
      if (pathname === '/api/emails/logs' && request.method === 'GET') {
        const admin = await verifyAdminAuth(request, env);
        if (!admin) return jsonResponse({ error: 'Unauthorized' }, 401, env);

        const { results } = await env.DB.prepare(
          'SELECT id, recipient, template, subject, status, provider_info, created_at FROM email_logs ORDER BY created_at DESC LIMIT 50'
        ).all();

        const emailConfigured = Boolean(env.RESEND_API_KEY || env.BREVO_API_KEY || env.EMAIL_WEBHOOK_URL);
        return jsonResponse({ logs: results || [], emailConfigured }, 200, env);
      }

      if (pathname === '/api/emails/test' && request.method === 'POST') {
        const admin = await verifyAdminAuth(request, env);
        if (!admin) return jsonResponse({ error: 'Unauthorized' }, 401, env);

        const body = await request.json();
        const to = String(body?.to || '').trim();
        const template = String(body?.template || 'otp');

        if (!to || !to.includes('@')) {
          return jsonResponse({ error: 'Please enter a valid recipient email address.' }, 400, env);
        }

        let built;
        if (template === 'welcome_admin') {
          built = buildAdminWelcomeEmail({
            name: 'Engr. Test Admin',
            email: to,
            role: 'Project Administrator',
            portalUrl: PORTAL_URL,
          });
        } else if (template === 'quote_client') {
          built = buildQuoteClientEmail({
            name: 'Engr. Test Client',
            org: 'Sample Infrastructure Partners',
            discipline: 'Road & Bridge Construction',
            terrain: 'Onshore',
            hub: 'Enugu (HQ)',
            notes: 'Sample test quote confirmation from the Rojel Nigeria Limited portal.',
          });
        } else if (template === 'quote_team') {
          built = buildQuoteTeamAlertEmail({
            name: 'Engr. Test Client',
            org: 'Sample Infrastructure Partners',
            contact: to,
            discipline: 'Swamp Oil Drilling Location Preparation',
            terrain: 'Swamp / Delta',
            hub: 'Port Harcourt',
            notes: 'Sample team alert notification from the Rojel website.',
            portalUrl: PORTAL_URL,
          });
        } else {
          built = buildOtpEmail({
            name: admin.fullName || 'Administrator',
            otp: generateSixDigitOtp(),
            expiresMinutes: 5,
          });
        }

        const result = await sendBrandedEmail(env, {
          to,
          subject: built.subject,
          html: built.html,
          template,
        });

        return jsonResponse(
          {
            ok: result.ok,
            status: result.status,
            providerInfo: result.providerInfo,
            subject: built.subject,
          },
          result.ok ? 200 : 503,
          env
        );
      }

      /* ============ 1. PUBLIC: GET /api/site-content ============ */
      if (pathname === '/api/site-content' && request.method === 'GET') {
        const row = await env.DB.prepare(
          'SELECT payload, updated_at FROM site_content WHERE slug = ?'
        )
          .bind('main')
          .first();

        return jsonResponse(
          {
            content: row ? JSON.parse(row.payload) : null,
            updatedAt: row?.updated_at || null,
          },
          200,
          env
        );
      }

      /* ============ 2. ADMIN: PUT /api/site-content ============ */
      if (pathname === '/api/site-content' && request.method === 'PUT') {
        const admin = await verifyAdminAuth(request, env);
        if (!admin) {
          return jsonResponse({ error: 'Unauthorized' }, 401, env);
        }

        const body = await request.json();
        if (!body?.content || typeof body.content !== 'object') {
          return jsonResponse({ error: 'Invalid payload: expected { content }' }, 400, env);
        }

        const now = new Date().toISOString();
        await env.DB.prepare(
          `INSERT INTO site_content (slug, payload, updated_at)
           VALUES ('main', ?, ?)
           ON CONFLICT(slug) DO UPDATE SET payload = excluded.payload, updated_at = excluded.updated_at`
        )
          .bind(JSON.stringify(body.content), now)
          .run();

        await env.DB.prepare(
          'INSERT INTO admin_audit_log (actor_email, action, target, created_at) VALUES (?, ?, ?, ?)'
        )
          .bind(admin.email, 'UPDATE_SITE_CONTENT', 'site_content:main', now)
          .run();

        return jsonResponse({ ok: true, updatedAt: now }, 200, env);
      }

      /* ============ 3. PUBLIC: POST /api/inquiries (+ AUTO QUOTE EMAILS) ============ */
      if (pathname === '/api/inquiries' && request.method === 'POST') {
        const body = await request.json();
        const id = body.id || `inq-${crypto.randomUUID()}`;
        const now = new Date().toISOString();

        const record = {
          name: String(body.name || 'Unnamed Client').slice(0, 140),
          org: String(body.org || '').slice(0, 160),
          contact: String(body.contact || '').slice(0, 160),
          discipline: String(body.discipline || 'EPC Contract Services').slice(0, 220),
          terrain: String(body.terrain || 'Onshore').slice(0, 60),
          hub: String(body.hub || 'Enugu (HQ)').slice(0, 60),
          notes: String(body.notes || '').slice(0, 2000),
        };

        await env.DB.prepare(
          `INSERT INTO project_inquiries
           (id, client_name, organization, contact_info, discipline, terrain, preferred_hub, notes, status, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'New', ?)`
        )
          .bind(
            id,
            record.name,
            record.org,
            record.contact,
            record.discipline,
            record.terrain,
            record.hub,
            record.notes,
            now
          )
          .run();

        // Send branded confirmation email to the client if they provided an email
        const clientEmail = extractEmail(record.contact);
        if (clientEmail) {
          const clientMail = buildQuoteClientEmail(record);
          await sendBrandedEmail(env, {
            to: clientEmail,
            subject: clientMail.subject,
            html: clientMail.html,
            template: 'quote_client',
          });
        }

        // Send branded alert email to Rojel team
        const teamEmail = env.NOTIFY_EMAIL || 'rojelnigeria@gmail.com';
        const teamMail = buildQuoteTeamAlertEmail({ ...record, portalUrl: PORTAL_URL });
        await sendBrandedEmail(env, {
          to: teamEmail,
          subject: teamMail.subject,
          html: teamMail.html,
          template: 'quote_team',
        });

        return jsonResponse({ ok: true, id, createdAt: now }, 201, env);
      }

      /* ============ 4. ADMIN: GET /api/inquiries ============ */
      if (pathname === '/api/inquiries' && request.method === 'GET') {
        const admin = await verifyAdminAuth(request, env);
        if (!admin) return jsonResponse({ error: 'Unauthorized' }, 401, env);

        const { results } = await env.DB.prepare(
          'SELECT * FROM project_inquiries ORDER BY created_at DESC LIMIT 200'
        ).all();

        const inquiries = (results || []).map((r) => ({
          id: r.id,
          name: r.client_name,
          org: r.organization,
          contact: r.contact_info,
          discipline: r.discipline,
          terrain: r.terrain,
          hub: r.preferred_hub,
          notes: r.notes,
          status: r.status,
          createdAt: r.created_at,
        }));

        return jsonResponse({ inquiries }, 200, env);
      }

      /* ============ 5. ADMIN: PATCH /api/inquiries/:id ============ */
      if (pathname.startsWith('/api/inquiries/') && request.method === 'PATCH') {
        const admin = await verifyAdminAuth(request, env);
        if (!admin) return jsonResponse({ error: 'Unauthorized' }, 401, env);

        const id = decodeURIComponent(pathname.replace('/api/inquiries/', ''));
        const body = await request.json();
        const allowed = ['New', 'Reviewing', 'Proposal Sent', 'Archived'];
        if (!allowed.includes(body?.status)) {
          return jsonResponse({ error: 'Invalid status' }, 400, env);
        }

        await env.DB.prepare('UPDATE project_inquiries SET status = ? WHERE id = ?')
          .bind(body.status, id)
          .run();

        return jsonResponse({ ok: true, id, status: body.status }, 200, env);
      }

      return jsonResponse({ error: 'Not found' }, 404, env);
    } catch (err) {
      console.error(JSON.stringify({ event: 'worker_error', message: err.message }));
      return jsonResponse({ error: 'Internal server error' }, 500, env);
    }
  },
};
