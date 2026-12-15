/**
 * Vercel Serverless Function: Proxy sicuro per invio lead + foto verso Make.com.
 * Risolve i blocchi CORS / Cloudflare WAF sulle chiamate browser dirette a hook.eu1.make.com,
 * verifica lato server il token Cloudflare Turnstile e restituisce l'eventuale URL della simulazione
 * restituito dal modulo Webhook Response di Make.com.
 */

function extractAfterUrl(rawText) {
  if (!rawText) return null;
  const trimmed = String(rawText).trim();
  if (!trimmed || trimmed.toLowerCase() === 'accepted') return null;

  if (/^https?:\/\/\S+$/i.test(trimmed)) {
    return trimmed;
  }

  try {
    const parsed = JSON.parse(trimmed);
    const candidate = parsed?.afterUrl || parsed?.after_url || parsed?.output || parsed?.url;
    if (Array.isArray(candidate) && typeof candidate[0] === 'string') {
      return /^https?:\/\//i.test(candidate[0]) ? candidate[0] : null;
    }
    if (typeof candidate === 'string' && /^https?:\/\//i.test(candidate.trim())) {
      return candidate.trim();
    }
  } catch {
    // Non è JSON (es. "Accepted"): fallback asincrono verso WhatsApp
  }

  return null;
}

export async function POST(request) {
  try {
    const incoming = await request.formData();

    // 1. Controllo Honeypot lato server (silent drop)
    const honeypot = String(incoming.get('honeypot') || incoming.get('website') || '').trim();
    if (honeypot.length > 0) {
      return Response.json({ ok: true, filtered: true, afterUrl: null }, { status: 200 });
    }

    // 2. Recupero URL Webhook Make.com dalle variabili d'ambiente
    const webhookUrl = process.env.WEBHOOK_URL || process.env.VITE_WEBHOOK_URL || '';
    if (!webhookUrl) {
      console.error('[api/submit] WEBHOOK_URL / VITE_WEBHOOK_URL non configurata');
      return Response.json({ error: 'Webhook non configurato sul server' }, { status: 500 });
    }

    // 3. Verifica server-side Cloudflare Turnstile (se TURNSTILE_SECRET_KEY è configurata)
    const turnstileSecret = process.env.TURNSTILE_SECRET_KEY || '';
    if (turnstileSecret) {
      const token = String(incoming.get('turnstile_token') || '').trim();
      if (!token) {
        return Response.json({ error: 'Token Turnstile mancante' }, { status: 400 });
      }

      const verifyBody = new URLSearchParams({
        secret: turnstileSecret,
        response: token,
      });
      const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
      if (ip) verifyBody.set('remoteip', ip);

      const verifyRes = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
        method: 'POST',
        body: verifyBody,
      });
      const verifyData = await verifyRes.json();

      if (!verifyData.success) {
        console.warn('[api/submit] Turnstile fallito:', verifyData['error-codes']);
        return Response.json(
          { error: 'Verifica di sicurezza Turnstile fallita', codes: verifyData['error-codes'] },
          { status: 403 }
        );
      }
    }

    // 4. Costruzione payload pulito per Make.com
    const outgoing = new FormData();
    const textFields = [
      'name',
      'email',
      'city',
      'phone',
      'goal',
      'privacy_consent',
      'marketing_consent',
      'client_timestamp',
      'turnstile_token',
    ];

    for (const field of textFields) {
      const value = incoming.get(field);
      if (value !== null && value !== undefined) {
        outgoing.append(field, String(value));
      }
    }

    const secretToken =
      process.env.WEBHOOK_SECRET || process.env.VITE_WEBHOOK_SECRET || 'bo_sec_funnel_v1';
    outgoing.append('honeypot', '');
    outgoing.append('secret_token', secretToken);

    const photo = incoming.get('photo');
    if (photo && typeof photo !== 'string') {
      outgoing.append('photo', photo, photo.name || 'photo.jpg');
    }

    // 5. Inoltro server-to-server verso Make.com (timeout 50s per rimanere entro il limite di 60s Vercel Hobby)
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 50000);

    try {
      const makeRes = await fetch(webhookUrl, {
        method: 'POST',
        headers: {
          Accept: 'application/json, text/plain, */*',
          'User-Agent': 'BeforeOne-Vercel-Proxy/1.0',
        },
        body: outgoing,
        signal: controller.signal,
      });

      const makeText = await makeRes.text();
      if (!makeRes.ok) {
        console.error('[api/submit] Errore Make.com:', makeRes.status, makeText.slice(0, 300));
        return Response.json(
          { error: 'Errore inoltro verso Make.com', status: makeRes.status },
          { status: 502 }
        );
      }

      const afterUrl = extractAfterUrl(makeText);
      return Response.json({ ok: true, makeStatus: makeRes.status, afterUrl }, { status: 200 });
    } catch (fetchErr) {
      if (fetchErr?.name === 'AbortError') {
        console.warn('[api/submit] Timeout attesa risposta Make (>50s): fallback verso WhatsApp');
        return Response.json({ ok: true, timedOut: true, afterUrl: null }, { status: 200 });
      }
      throw fetchErr;
    } finally {
      clearTimeout(timeoutId);
    }
  } catch (error) {
    console.error('[api/submit] Errore interno:', error);
    return Response.json({ error: 'Errore interno del server' }, { status: 500 });
  }
}
