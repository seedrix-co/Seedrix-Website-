const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
app.set('trust proxy', true);
app.use(express.json({ limit: '50kb' }));

const BREVO_API_KEY = process.env.BREVO_API_KEY;
const SITE_EMAIL = process.env.SITE_EMAIL || 'info@seedrix.co';
const LEAD_INBOX = process.env.LEAD_INBOX || SITE_EMAIL;
const LEADS_FILE = process.env.LEADS_FILE || path.join(__dirname, 'data', 'leads.jsonl');
/** Optional: POST every lead as JSON to a CRM / n8n / Make / Zapier webhook */
const LEAD_WEBHOOK_URL = process.env.LEAD_WEBHOOK_URL;

const SOURCES = new Set(['personal-brand-audit', 'project-enquiry', 'brand-kit', 'brand-kit-purchase', 'editor-access']);
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/* Simple per-IP rate limit: 8 leads per 10 minutes */
const hits = new Map();
function limited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 8;
}

const clip = (v, n = 2000) => (typeof v === 'string' ? v.trim().slice(0, n) : '');

async function sendEmail({ to, toName, subject, text, replyTo }) {
  if (!BREVO_API_KEY) {
    console.warn('BREVO_API_KEY not set; email skipped:', subject);
    return;
  }
  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { accept: 'application/json', 'api-key': BREVO_API_KEY, 'content-type': 'application/json' },
    body: JSON.stringify({
      sender: { name: 'Seedrix', email: SITE_EMAIL },
      to: [{ email: to, name: toName || to }],
      ...(replyTo ? { replyTo } : {}),
      subject,
      textContent: text,
    }),
  });
  if (!res.ok) throw new Error(`Brevo ${res.status}: ${await res.text()}`);
}

function storeLead(lead) {
  try {
    fs.mkdirSync(path.dirname(LEADS_FILE), { recursive: true });
    fs.appendFileSync(LEADS_FILE, JSON.stringify(lead) + '\n');
  } catch (err) {
    console.error('Could not write lead file:', err.message);
  }
}

app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.post('/lead', async (req, res) => {
  const b = req.body || {};
  if (clip(b.website)) return res.json({ success: true }); // honeypot: pretend success

  const lead = {
    at: new Date().toISOString(),
    source: SOURCES.has(b.source) ? b.source : 'project-enquiry',
    name: clip(b.name, 120),
    email: clip(b.email, 200),
    phone: clip(b.phone, 40),
    company: clip(b.company, 160),
    service: clip(b.service, 120),
    budget: clip(b.budget, 60),
    message: clip(b.message, 4000),
    page: clip(b.page, 200),
    utm: b.utm && typeof b.utm === 'object' ? b.utm : {},
    meta: b.meta && typeof b.meta === 'object' ? b.meta : undefined,
    ip: req.ip,
  };

  if (!lead.name || !EMAIL_RE.test(lead.email)) {
    return res.status(400).json({ success: false, error: 'Add your name and a valid email, then try again.' });
  }
  if (limited(req.ip)) {
    return res.status(429).json({ success: false, error: 'Too many requests. Wait a few minutes or email info@seedrix.co.' });
  }

  storeLead(lead);

  const lines = [
    `New lead: ${lead.source}`,
    '',
    `Name:     ${lead.name}`,
    `Email:    ${lead.email}`,
    `Phone:    ${lead.phone || '-'}`,
    `Company:  ${lead.company || '-'}`,
    `Service:  ${lead.service || '-'}`,
    `Budget:   ${lead.budget || '-'}`,
    `Page:     ${lead.page || '-'}`,
    `UTM:      ${Object.entries(lead.utm).map(([k, v]) => `${k}=${v}`).join(' ') || '-'}`,
    '',
    'Message:',
    lead.message || '-',
  ];
  if (lead.meta) lines.push('', 'Details:', JSON.stringify(lead.meta, null, 2));

  try {
    await sendEmail({
      to: LEAD_INBOX,
      toName: 'Seedrix',
      subject: `[${lead.source}] ${lead.name}${lead.company ? ` (${lead.company})` : ''}`,
      text: lines.join('\n'),
      replyTo: { email: lead.email, name: lead.name },
    });

    if (lead.source === 'brand-kit' && lead.meta) {
      const m = lead.meta;
      await sendEmail({
        to: lead.email,
        toName: lead.name,
        subject: `Your ${lead.company || 'brand'} guidelines from Seedrix`,
        text: [
          `Hi ${lead.name.split(' ')[0]},`,
          '',
          `Here's a copy of the brand guidelines you generated for ${lead.company}.`,
          '',
          `Palette: ${(m.palette || []).join(', ')}`,
          `Headings: ${m.fonts?.heading || '-'}   Body: ${m.fonts?.body || '-'}`,
          `Personality: ${(m.traits || []).join(', ')}`,
          '',
          'Open the generator again any time to edit it or save it as a PDF: https://www.seedrix.co/brand-kit',
          '',
          'If you want the full identity built (logo, content system and launch plan), reply to this email and we will set up a call.',
          '',
          'Seedrix',
          'www.seedrix.co',
        ].join('\n'),
      });
    }
  } catch (err) {
    // The lead is already stored; don't fail the visitor because email failed.
    console.error('Lead email failed:', err.message);
  }

  if (LEAD_WEBHOOK_URL) {
    fetch(LEAD_WEBHOOK_URL, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(lead) })
      .catch((err) => console.error('Lead webhook failed:', err.message));
  }

  res.json({ success: true });
});

/* Legacy endpoint used by the previous site; kept so old forms keep working. */
app.post('/send-inquiry', (req, res, next) => {
  req.url = '/lead';
  req.body = { ...req.body, source: 'project-enquiry' };
  app.handle(req, res, next);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`API server listening on port ${PORT}`));
