// Turns a spoken question into text with Grandpa AI. The page sends the
// recording itself as the request body (audio/webm, audio/mp4, audio/ogg...);
// this returns { text }. Costs about $0.006 a minute.
import { guard, auth, fail, GRANDPA } from '../lib/common.js';

export const config = { api: { bodyParser: false } };

const TYPES = ['audio/webm', 'audio/ogg', 'audio/mp4', 'audio/m4a', 'audio/x-m4a', 'audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/x-wav'];
const MAX = 4 * 1024 * 1024;
const HINT = 'Christ Laborers Church, Paynesville, Liberia, Woodcamp, Pipeline, Bishop Togbah, Equipping The Saints, Gospel, Jesus Christ, WhatsApp';

async function readBody(req) {
  if (Buffer.isBuffer(req.body)) return req.body;
  const parts = []; let size = 0;
  for await (const c of req) { size += c.length; if (size > MAX) return null; parts.push(c); }
  return Buffer.concat(parts);
}

export default async function handler(req, res) {
  if (guard(req, res)) return;
  const type = String(req.headers['content-type'] || '').split(';')[0].trim().toLowerCase();
  if (!TYPES.includes(type)) return res.status(400).json({ error: 'Send a sound recording' });
  const audio = await readBody(req);
  if (!audio) return res.status(413).json({ error: 'The recording is too long' });
  if (audio.length < 1000) return res.status(400).json({ error: 'The recording is empty' });
  try {
    const q = new URLSearchParams({ model: 'grandpa-listen', response_format: 'json', prompt: HINT });
    const r = await fetch(`${GRANDPA}/audio/transcriptions?${q}`, {
      method: 'POST',
      headers: auth({ 'Content-Type': type }),
      body: audio,
    });
    if (!r.ok) return fail(res, r, 'Grandpa could not hear the question');
    const data = await r.json();
    return res.json({ text: String(data.text || '').trim() });
  } catch (e) {
    return res.status(502).json({ error: 'Grandpa AI could not be reached' });
  }
}
