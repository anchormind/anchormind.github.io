/**
 * Anchormind Contact Form Worker (Cloudflare Workers + Resend)
 * Zero dependencies · CORS-locked · Honeypot + Rate Limiting · Reply-To Lead
 */

const RATE_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const RATE_MAX_REQUESTS = 5;
const rateBuckets = new Map();

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getCorsHeaders(origin, env) {
  const allowed = String(env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const allowOrigin = origin && allowed.includes(origin) ? origin : allowed[0] || '*';
  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Accept',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}

function jsonResponse(body, status, corsHeaders) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
      ...corsHeaders,
    },
  });
}

function isRateLimited(ip) {
  if (!ip) return false;
  const now = Date.now();
  const history = (rateBuckets.get(ip) || []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (history.length >= RATE_MAX_REQUESTS) {
    rateBuckets.set(ip, history);
    return true;
  }
  history.push(now);
  rateBuckets.set(ip, history);
  return false;
}

async function parseBody(request) {
  const ct = request.headers.get('content-type') || '';
  if (ct.includes('application/json')) {
    return await request.json();
  }
  if (ct.includes('multipart/form-data') || ct.includes('application/x-www-form-urlencoded')) {
    const fd = await request.formData();
    const out = {};
    for (const [k, v] of fd.entries()) {
      out[k] = typeof v === 'string' ? v : '';
    }
    return out;
  }
  return {};
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const corsHeaders = getCorsHeaders(origin, env);

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    if (request.method !== 'POST') {
      return jsonResponse({ ok: false, error: 'Method not allowed' }, 405, corsHeaders);
    }

    const ip = request.headers.get('CF-Connecting-IP') || '';
    if (isRateLimited(ip)) {
      return jsonResponse(
        { ok: false, error: 'Too many requests. Please try again in a few minutes.' },
        429,
        corsHeaders
      );
    }

    let data;
    try {
      data = await parseBody(request);
    } catch {
      return jsonResponse({ ok: false, error: 'Invalid request payload' }, 400, corsHeaders);
    }

    // Silent honeypot drop for bots
    if (data._honey && String(data._honey).trim() !== '') {
      return jsonResponse({ ok: true }, 200, corsHeaders);
    }

    const name = String(data.name || '').trim().slice(0, 120);
    const email = String(data.email || '').trim().slice(0, 180);
    const topic = String(data.focus_areas || 'General Inquiry').trim().slice(0, 200);
    const message = String(data.message || '').trim().slice(0, 5000);

    if (!name || !email || !message) {
      return jsonResponse({ ok: false, error: 'Name, email, and message are required.' }, 400, corsHeaders);
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return jsonResponse({ ok: false, error: 'Please provide a valid email address.' }, 400, corsHeaders);
    }

    if (!env.RESEND_API_KEY) {
      return jsonResponse({ ok: false, error: 'Server email configuration missing.' }, 500, corsHeaders);
    }

    const subject =
      topic && topic !== 'General Inquiry'
        ? `[Anchormind] ${name} — ${topic}`
        : `[Anchormind] New inquiry from ${name}`;

    const textBody = [
      `New message from anchormind.com`,
      `--------------------------------`,
      `Name:  ${name}`,
      `Email: ${email}`,
      `Topic: ${topic}`,
      ``,
      `Message:`,
      message,
    ].join('\n');

    const htmlBody = `
      <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;background:#f5f3ec;padding:32px;color:#111215;">
        <div style="max-width:580px;margin:0 auto;background:#ffffff;border:1px solid #e4e1d7;border-radius:14px;padding:32px;">
          <div style="font-family:ui-monospace,SFMono-Regular,monospace;font-size:11px;letter-spacing:0.1em;text-transform:uppercase;color:#e8452c;margin-bottom:10px;">
            ANCHORMIND · NEW WEBSITE INQUIRY
          </div>
          <h2 style="margin:0 0 20px;font-size:22px;letter-spacing:-0.02em;color:#111215;">
            ${escapeHtml(name)} reached out
          </h2>
          <table style="width:100%;border-collapse:collapse;margin-bottom:22px;font-size:14px;">
            <tr>
              <td style="padding:8px 0;color:#686d7b;width:84px;border-bottom:1px solid #efede6;">Name</td>
              <td style="padding:8px 0;font-weight:600;border-bottom:1px solid #efede6;">${escapeHtml(name)}</td>
            </tr>
            <tr>
              <td style="padding:8px 0;color:#686d7b;border-bottom:1px solid #efede6;">Email</td>
              <td style="padding:8px 0;border-bottom:1px solid #efede6;"><a href="mailto:${escapeHtml(email)}" style="color:#111215;">${escapeHtml(email)}</a></td>
            </tr>
            <tr>
              <td style="padding:8px 0;color:#686d7b;border-bottom:1px solid #efede6;">Topic</td>
              <td style="padding:8px 0;border-bottom:1px solid #efede6;">${escapeHtml(topic)}</td>
            </tr>
          </table>
          <div style="font-size:15px;line-height:1.65;color:#26272c;white-space:pre-wrap;background:#faf8f3;border:1px solid #efede6;border-radius:10px;padding:18px;">${escapeHtml(message)}</div>
          <p style="margin:22px 0 0;font-size:12px;color:#777a86;">
            Reply directly to this email to respond to ${escapeHtml(name)}.
          </p>
        </div>
      </div>
    `;

    try {
      const resendRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${env.RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: env.FROM_EMAIL || 'Anchormind Website <onboarding@resend.dev>',
          to: [env.TO_EMAIL || 'info@anchormind.com'],
          reply_to: email,
          subject,
          text: textBody,
          html: htmlBody,
        }),
      });

      if (!resendRes.ok) {
        const errText = await resendRes.text();
        console.error('Resend error:', resendRes.status, errText);
        return jsonResponse({ ok: false, error: 'Failed to send email.' }, 502, corsHeaders);
      }

      return jsonResponse({ ok: true }, 200, corsHeaders);
    } catch (err) {
      console.error('Worker exception:', err);
      return jsonResponse({ ok: false, error: 'Upstream email delivery failed.' }, 502, corsHeaders);
    }
  },
};
