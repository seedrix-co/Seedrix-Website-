const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
app.set('trust proxy', true);
app.use(express.json({ limit: '50kb' }));

/** All site email goes from and to this address. */
const SITE_EMAIL = process.env.SITE_EMAIL || 'info@seedrix.co';
/** Optional. When unset, enquiries are only saved to LEADS_FILE (no email sent). */
const BREVO_API_KEY = process.env.BREVO_API_KEY;
const LEADS_FILE = process.env.LEADS_FILE || path.join(__dirname, 'data', 'leads.jsonl');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const clip = (v, n = 4000) => (typeof v === 'string' ? v.trim().slice(0, n) : '');

function saveLead(lead) {
  fs.mkdirSync(path.dirname(LEADS_FILE), { recursive: true });
  fs.appendFileSync(LEADS_FILE, JSON.stringify(lead) + '\n');
}

async function emailLead(lead) {
  if (!BREVO_API_KEY) return false;
  const text = [
    'New inquiry from the website',
    '',
    `Name:     ${lead.name}`,
    `Email:    ${lead.email}`,
    `Company:  ${lead.company || '-'}`,
    `Service:  ${lead.service}`,
    '',
    'Message:',
    lead.message,
  ].join('\n');
  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { accept: 'application/json', 'api-key': BREVO_API_KEY, 'content-type': 'application/json' },
    body: JSON.stringify({
      sender: { name: 'Seedrix Website', email: SITE_EMAIL },
      to: [{ email: SITE_EMAIL, name: 'Seedrix' }],
      replyTo: { email: lead.email, name: lead.name },
      subject: `Website inquiry from ${lead.name}`,
      textContent: text,
    }),
  });
  if (!res.ok) throw new Error(`Brevo ${res.status}: ${await res.text()}`);
  return true;
}

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.post('/send-inquiry', async (req, res) => {
  const b = req.body || {};
  const lead = {
    at: new Date().toISOString(),
    name: clip(b.name, 120),
    email: clip(b.email, 200),
    company: clip(b.company, 160),
    service: clip(b.service, 120),
    message: clip(b.message),
    ip: req.ip,
  };

  if (!lead.name || !lead.email || !lead.service || !lead.message) {
    return res.status(400).json({ success: false, error: 'Required fields missing' });
  }
  if (!EMAIL_RE.test(lead.email)) {
    return res.status(400).json({ success: false, error: 'Invalid email address' });
  }

  try {
    saveLead(lead);
  } catch (err) {
    console.error('Could not save lead:', err.message);
    return res.status(500).json({ success: false, error: `Could not send. Please email ${SITE_EMAIL}.` });
  }

  try {
    const sent = await emailLead(lead);
    console.log(`Lead saved${sent ? ' and emailed' : ''}: ${lead.email}`);
  } catch (err) {
    // The lead is already saved; don't fail the visitor because email failed.
    console.error('Lead email failed:', err.message);
  }

  res.json({ success: true });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`API server listening on port ${PORT}`));
