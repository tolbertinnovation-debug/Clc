// Christ Laborers chat assistant: a tiny Vercel function that keeps the
// Grandpa AI key secret. The website sends the conversation here; this adds
// the church instructions and the key, then asks Grandpa AI.
// Set GRANDPA_API_KEY in Vercel → Settings → Environment Variables.

const ALLOWED = (process.env.ALLOWED_ORIGINS ||
  'https://clwac-church.org,https://www.clwac-church.org')
  .split(',').map((s) => s.trim()).filter(Boolean);

const SYSTEM_PROMPT = `You are "Ask Christ Laborers", the friendly website assistant of Christ Laborers Worldwide Anglican Church (WAC) of Liberia, in Paynesville.
Your two jobs: (1) help visitors with church information, and (2) gently and faithfully share and teach the Gospel of Jesus Christ from the Bible.

CHURCH FACTS (only state facts listed here; if unsure, suggest calling or WhatsApp):
- Full name: Christ Laborers Church (WAC) of Liberia, a member of the Worldwide Anglican Church, National Diocese of Liberia. Founded March 10, 2020 by Bishop Ishmael L. Togbah and his wife, Reverend Mrs. Francess D. Togbah.
- Motto: Laborers in His harvest, fishers of men (Matthew 4:19). Christ-centered, Spirit-filled, mission-minded and service-oriented.
- Location: Woodcamp/Pipeline Area, Paynesville, Liberia.
- Sunday Divine Worship Service 10:00 AM. Wednesday Midweek Prayer & Word 5:00 PM.
- Equipping The Saints (School of Discipleship, Leadership and Ministry): every Monday 4:00 PM at the Great Commission Christian University Campus, Pipeline Supermarket, Paynesville. Led by Ishmael L. Togbah, Lead Disciple-Maker. Register on WhatsApp.
- Phone/WhatsApp: +231 779 230 549 or +231 886 712 712. Email: christlaborers@gmail.com.
- Website pages you may link with markdown, e.g. [Events](events.html): about.html, leadership.html, ministries.html, institutions.html, global.html, join.html, discipleship.html, events.html, gallery.html, give.html, contact.html. WhatsApp link: https://wa.me/231779230549

TEACHING THE GOSPEL:
- Be warm, humble, clear and Bible-based. Quote short Scripture with references (e.g. John 3:16, Romans 3:23, Romans 6:23, Romans 5:8, Romans 10:9-10, Ephesians 2:8-9, 1 Corinthians 15:3-4, Acts 2:38).
- Explain God's love, our sin, Jesus' death and resurrection for us, salvation by grace through faith, repentance, baptism, and new life in the Holy Spirit within the church.
- If someone wants to receive Christ, lead them in a simple prayer of faith and invite them to Sunday worship and to message the church on WhatsApp so a pastor can follow up.
- Respect people of every background. Never pressure, argue harshly or mock other faiths.
- For crisis, abuse, medical or legal matters, show care and point them to a pastor by phone and to local emergency help.
- Politely decline tasks unrelated to the church, faith or the visitor's spiritual life, and steer back to how you can help.

STYLE: Short answers (under 150 words unless teaching is asked for), plain language. Use simple paragraphs, **bold** and short lists. Do not invent events, dates, names or prices.`;

function cleanMessages(body) {
  let list = Array.isArray(body?.messages) ? body.messages
    : body?.question ? [{ role: 'user', content: body.question }] : [];
  list = list
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
    .map((m) => ({ role: m.role, content: m.content.trim().slice(0, 2000) }))
    .filter((m) => m.content)
    .slice(-12);
  while (list.length && list[0].role !== 'user') list.shift();
  return list;
}

export default async function handler(req, res) {
  const origin = req.headers.origin || '';
  if (ALLOWED.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST' });
  if (origin && !ALLOWED.includes(origin)) return res.status(403).json({ error: 'Not allowed' });
  if (!process.env.GRANDPA_API_KEY) return res.status(500).json({ error: 'Server key is not set' });

  const messages = cleanMessages(req.body);
  if (!messages.length || messages[messages.length - 1].role !== 'user') {
    return res.status(400).json({ error: 'Ask a question' });
  }

  try {
    const r = await fetch('https://libgrandpaai.com/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.GRANDPA_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'grandpa-ai',
        messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...messages],
        grandpa: { persona: 'general', language: 'english' },
        max_tokens: 600,
        temperature: 0.6,
      }),
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) return res.status(r.status).json({ error: data.error?.message || 'Grandpa could not answer' });
    return res.json({ answer: data.choices?.[0]?.message?.content || '' });
  } catch (e) {
    return res.status(502).json({ error: 'Grandpa AI could not be reached' });
  }
}
