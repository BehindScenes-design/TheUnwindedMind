const KV_KEY = 'library_data_v1';

const JSON_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store'
};

function jsonResponse(payload, status = 200) {
  return new Response(JSON.stringify(payload), { status, headers: JSON_HEADERS });
}

function constantTimeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

async function handleApi(request, env, url) {
  if (request.method === 'GET') {
    const oembedId = url.searchParams.get('oembed');
    if (oembedId && /^[a-zA-Z0-9_-]{11}$/.test(oembedId)) {
      try {
        const ytUrl = `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${oembedId}&format=json`;
        const res = await fetch(ytUrl);
        if (!res.ok) return jsonResponse({ error: 'Video not found or embedding disabled' }, 404);
        const meta = await res.json();
        return jsonResponse({ title: meta.title || '', author: meta.author_name || '' });
      } catch {
        return jsonResponse({ error: 'Could not reach YouTube' }, 502);
      }
    }

    if (!env.LIBRARY_KV) {
      return jsonResponse({ initialized: false, data: null, warning: 'LIBRARY_KV not bound' });
    }

    const stored = await env.LIBRARY_KV.get(KV_KEY, 'json');
    return stored
      ? jsonResponse({ initialized: true, data: stored })
      : jsonResponse({ initialized: false, data: null });
  }

  if (request.method === 'POST') {
    if (!env.ADMIN_PASSWORD) {
      return jsonResponse({ error: 'ADMIN_PASSWORD is not configured in Worker secrets.' }, 500);
    }

    const authHeader = request.headers.get('Authorization') || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';

    if (!constantTimeEqual(token, env.ADMIN_PASSWORD)) {
      return jsonResponse({ error: 'Incorrect passcode.' }, 401);
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return jsonResponse({ error: 'Invalid JSON payload.' }, 400);
    }

    if (body.action === 'verify') {
      return jsonResponse({ ok: true });
    }

    if (!env.LIBRARY_KV) {
      return jsonResponse({ error: 'LIBRARY_KV namespace is not bound.' }, 500);
    }

    const cleanData = {
      categories: Array.isArray(body.categories) ? body.categories : [],
      series: Array.isArray(body.series) ? body.series : [],
      sessions: Array.isArray(body.sessions) ? body.sessions : [],
      updatedAt: new Date().toISOString()
    };

    await env.LIBRARY_KV.put(KV_KEY, JSON.stringify(cleanData));
    return jsonResponse({ ok: true, updatedAt: cleanData.updatedAt });
  }

  return jsonResponse({ error: 'Method not allowed' }, 405);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/library') {
      return handleApi(request, env, url);
    }
    return env.ASSETS.fetch(request);
  }
};
