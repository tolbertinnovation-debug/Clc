// Reads an answer aloud with Grandpa AI's own voice. The page sends { text };
// this returns an MP3. Costs about $0.03 per 1,000 characters.
import { guard, auth, fail, GRANDPA } from '../lib/common.js';

const VOICE = process.env.GRANDPA_VOICE || 'onyx';        // a deep male voice
const ACCENT = process.env.GRANDPA_ACCENT || 'light';     // light, full (strong Liberian) or off
const SPEED = Number(process.env.GRANDPA_SPEED || 0.95);

export default async function handler(req, res) {
  if (guard(req, res)) return;
  let text = String(req.body?.text || '').replace(/\s+/g, ' ').trim();
  if (!text) return res.status(400).json({ error: 'Nothing to read' });
  if (text.length > 2000) {
    // Grandpa reads at most 2,000 characters: stop at the last full sentence.
    text = text.slice(0, 2000);
    const end = Math.max(text.lastIndexOf('. '), text.lastIndexOf('! '), text.lastIndexOf('? '));
    if (end > 1000) text = text.slice(0, end + 1);
  }
  try {
    const r = await fetch(`${GRANDPA}/audio/speech`, {
      method: 'POST',
      headers: auth({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({
        model: 'grandpa-voice', input: text, voice: VOICE,
        response_format: 'mp3', speed: SPEED, grandpa: { accent: ACCENT },
      }),
    });
    if (!r.ok) return fail(res, r, 'Grandpa could not read this aloud');
    const audio = Buffer.from(await r.arrayBuffer());
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).send(audio);
  } catch (e) {
    return res.status(502).json({ error: 'Grandpa AI could not be reached' });
  }
}
