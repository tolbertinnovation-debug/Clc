// Shared by the chat server's functions: which websites may use them, and the key.
export const ALLOWED = (process.env.ALLOWED_ORIGINS ||
  'https://clwac-church.org,https://www.clwac-church.org')
  .split(',').map((s) => s.trim()).filter(Boolean);

export const GRANDPA = 'https://libgrandpaai.com/v1';

// Sets CORS headers and answers preflight/forbidden requests.
// Returns true when the request was already answered.
export function guard(req, res) {
  const origin = req.headers.origin || '';
  if (ALLOWED.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  if (req.method === 'OPTIONS') { res.status(204).end(); return true; }
  if (req.method !== 'POST') { res.status(405).json({ error: 'Use POST' }); return true; }
  if (origin && !ALLOWED.includes(origin)) { res.status(403).json({ error: 'Not allowed' }); return true; }
  if (!process.env.GRANDPA_API_KEY) { res.status(500).json({ error: 'Server key is not set' }); return true; }
  return false;
}

export function auth(extra = {}) {
  return { Authorization: `Bearer ${process.env.GRANDPA_API_KEY}`, ...extra };
}

// Passes Grandpa AI's error message on to the page.
export async function fail(res, r, fallback) {
  const data = await r.json().catch(() => ({}));
  return res.status(r.status).json({ error: data.error?.message || fallback, code: data.error?.code });
}
