/* global process, global */
import { POST } from '../../api/submit.js';

function assert(condition, message) {
  if (!condition) {
    console.error('❌ FAILED:', message);
    process.exit(1);
  }
}

console.log('🧪 Test suite per api/submit.js...');

const originalFetch = global.fetch;

// 1. Test honeypot drop (nessuna chiamata a Make)
let fetchCalled = false;
global.fetch = async () => {
  fetchCalled = true;
  return new Response('ok', { status: 200 });
};
process.env.WEBHOOK_URL = 'https://hook.eu1.make.com/test';
delete process.env.TURNSTILE_SECRET_KEY;

{
  const fd = new FormData();
  fd.append('name', 'Bot');
  fd.append('honeypot', 'http://spam.example');
  const req = new Request('https://example.com/api/submit', { method: 'POST', body: fd });
  const res = await POST(req);
  const json = await res.json();
  assert(res.status === 200 && json.filtered === true && !fetchCalled, 'Honeypot blocca senza chiamare Make');
}

// 2. Test inoltro valido verso Make
{
  let forwardedUrl = '';
  let forwardedEmail = '';
  let forwardedCity = '';
  let forwardedSecret = '';
  let forwardedPhotoName = '';
  global.fetch = async (url, init) => {
    forwardedUrl = url;
    forwardedEmail = init.body.get('email');
    forwardedCity = init.body.get('city');
    forwardedSecret = init.body.get('secret_token');
    const photo = init.body.get('photo');
    forwardedPhotoName = photo?.name || '';
    return new Response('Accepted', { status: 200 });
  };

  const fd = new FormData();
  fd.append('name', 'Giulia Rossi');
  fd.append('email', 'giulia@example.it');
  fd.append('city', 'Milano');
  fd.append('phone', '+393331234567');
  fd.append('goal', '10kg');
  fd.append('honeypot', '');
  fd.append('photo', new Blob(['fake-jpeg-bytes'], { type: 'image/jpeg' }), 'test.jpg');

  const req = new Request('https://example.com/api/submit', { method: 'POST', body: fd });
  const res = await POST(req);
  const json = await res.json();

  assert(res.status === 200 && json.ok === true, 'Inoltro a Make riuscito');
  assert(json.afterUrl === null, 'Fallback asincrono quando Make risponde Accepted');
  assert(forwardedUrl === 'https://hook.eu1.make.com/test', 'URL Make corretto');
  assert(forwardedEmail === 'giulia@example.it', 'Email inoltrata correttamente');
  assert(forwardedCity === 'Milano', 'Città inoltrata correttamente');
  assert(forwardedSecret === 'bo_sec_funnel_v1', 'Secret token inserito');
  assert(forwardedPhotoName === 'test.jpg', 'Foto inoltrata con filename');
}

// 2b. Test inoltro con Webhook Response JSON da Make (afterUrl)
{
  global.fetch = async () =>
    Response.json({ afterUrl: 'https://replicate.delivery/pbxt/example/out.jpg' }, { status: 200 });

  const fd = new FormData();
  fd.append('name', 'Giulia');
  fd.append('phone', '+393331234567');
  fd.append('honeypot', '');

  const req = new Request('https://example.com/api/submit', { method: 'POST', body: fd });
  const res = await POST(req);
  const json = await res.json();

  assert(
    res.status === 200 && json.ok === true && json.afterUrl === 'https://replicate.delivery/pbxt/example/out.jpg',
    'Estrazione afterUrl da Webhook Response Make riuscita'
  );
}

// 3. Test Turnstile server-side failure -> 403 senza chiamare Make
{
  process.env.TURNSTILE_SECRET_KEY = 'secret-test';
  let makeCalled = false;
  global.fetch = async (url) => {
    if (String(url).includes('siteverify')) {
      return Response.json({ success: false, 'error-codes': ['invalid-input-response'] });
    }
    makeCalled = true;
    return new Response('Accepted', { status: 200 });
  };

  const fd = new FormData();
  fd.append('name', 'Giulia');
  fd.append('turnstile_token', 'bad-token');

  const req = new Request('https://example.com/api/submit', { method: 'POST', body: fd });
  const res = await POST(req);
  assert(res.status === 403 && !makeCalled, 'Turnstile non valido restituisce 403 e blocca Make');
}

global.fetch = originalFetch;
console.log('✅ TUTTI I TEST DI API/SUBMIT SUPERATI!');
