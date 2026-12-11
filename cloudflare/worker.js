/**
 * Rojel Nigeria Limited — Cloudflare Workers + D1 Edge API
 * - Public fast reads:  GET  /api/site-content
 * - Public brief inbox: POST /api/inquiries
 * - Admin protected:    PUT  /api/site-content
 *                       GET  /api/inquiries
 *                       PATCH /api/inquiries/:id
 *
 * Verifies Supabase Auth JWTs via SUPABASE_URL + SUPABASE_ANON_KEY Worker secrets.
 */

function corsHeaders(env) {
  return {
    'Access-Control-Allow-Origin': env.ALLOWED_ORIGIN || '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, OPTIONS',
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

async function verifyAdminJwt(request, env) {
  const auth = request.headers.get('Authorization') || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  if (!token) return null;

  // Verify token against Supabase Auth when configured
  if (env.SUPABASE_URL && env.SUPABASE_ANON_KEY) {
    const res = await fetch(`${env.SUPABASE_URL}/auth/v1/user`, {
      headers: {
        Authorization: `Bearer ${token}`,
        apikey: env.SUPABASE_ANON_KEY,
      },
    });
    if (!res.ok) return null;
    const user = await res.json();
    return user?.email ? user : null;
  }

  return null;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const { pathname } = url;

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(env) });
    }

    try {
      // 1. Public: GET /api/site-content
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

      // 2. Admin: PUT /api/site-content
      if (pathname === '/api/site-content' && request.method === 'PUT') {
        const admin = await verifyAdminJwt(request, env);
        if (!admin) {
          return jsonResponse({ error: 'Unauthorized: valid Supabase admin token required' }, 401, env);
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

        console.log(JSON.stringify({ event: 'site_content_updated', actor: admin.email, ts: now }));
        return jsonResponse({ ok: true, updatedAt: now }, 200, env);
      }

      // 3. Public: POST /api/inquiries (from landing page Project Brief Builder)
      if (pathname === '/api/inquiries' && request.method === 'POST') {
        const body = await request.json();
        const id = body.id || `inq-${crypto.randomUUID()}`;
        const now = new Date().toISOString();

        await env.DB.prepare(
          `INSERT INTO project_inquiries
           (id, client_name, organization, contact_info, discipline, terrain, preferred_hub, notes, status, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'New', ?)`
        )
          .bind(
            id,
            String(body.name || 'Unnamed Client').slice(0, 140),
            String(body.org || '').slice(0, 160),
            String(body.contact || '').slice(0, 160),
            String(body.discipline || 'EPC Contract Services').slice(0, 220),
            String(body.terrain || 'Onshore').slice(0, 60),
            String(body.hub || 'Enugu (HQ)').slice(0, 60),
            String(body.notes || '').slice(0, 2000),
            now
          )
          .run();

        console.log(JSON.stringify({ event: 'inquiry_created', id, discipline: body.discipline, ts: now }));
        return jsonResponse({ ok: true, id, createdAt: now }, 201, env);
      }

      // 4. Admin: GET /api/inquiries
      if (pathname === '/api/inquiries' && request.method === 'GET') {
        const admin = await verifyAdminJwt(request, env);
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

      // 5. Admin: PATCH /api/inquiries/:id
      if (pathname.startsWith('/api/inquiries/') && request.method === 'PATCH') {
        const admin = await verifyAdminJwt(request, env);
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
