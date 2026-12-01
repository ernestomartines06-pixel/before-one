// Endpoint e link esterni del funnel (configurabili via Environment Variables su Vercel)
export const WEBHOOK_URL = import.meta.env.VITE_WEBHOOK_URL || '';
export const BOOKING_URL = import.meta.env.VITE_BOOKING_URL || '#prenota';
export const PRIVACY_URL =
  import.meta.env.VITE_PRIVACY_URL || 'https://www.iubenda.com/privacy-policy/71624897';
export const COOKIE_URL =
  import.meta.env.VITE_COOKIE_URL || 'https://www.iubenda.com/privacy-policy/71624897/cookie-policy';

// Meta Pixel ID (se vuoto, il pixel non viene inizializzato)
export const META_PIXEL_ID = import.meta.env.VITE_META_PIXEL_ID || '';

// Protezioni di sicurezza e anti-abuso
// Inserisci la Site Key di Cloudflare Turnstile (se vuota, il form funziona senza interruzione)
export const TURNSTILE_SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY || '';
// Firma di sicurezza inviata nel payload per validare la richiesta su Make.com
export const WEBHOOK_SECRET = import.meta.env.VITE_WEBHOOK_SECRET || 'bo_sec_funnel_v1';
// Finestra temporale di cooldown per prevenire spam dallo stesso dispositivo (in minuti)
export const RATE_LIMIT_MINUTES = 15;

// Headline above the fold. Variante scelta via URL per A/B test dalle ads: ?h=b
export const HEADLINES = {
  a: 'Il tuo possibile dopo, prima ancora di iniziare.',
  b: 'Guarda come potresti vederti dopo il tuo percorso Before One.',
  c: 'Visualizza il tuo possibile cambiamento prima ancora di iniziare.',
};

export function pickHeadline() {
  const key = new URLSearchParams(window.location.search).get('h');
  return HEADLINES[key] ? { key, text: HEADLINES[key] } : { key: 'a', text: HEADLINES.a };
}

// Opzioni selezionabili nello step obiettivo ("Quanti kg vuoi perdere?")
export const GOALS = [
  { id: '5kg', label: '5kg' },
  { id: '10kg', label: '10kg' },
  { id: '15kg', label: '15kg' },
  { id: '20kg', label: '20kg' },
  { id: '25kg', label: '25kg' },
];

export const DISCLAIMER_SHORT = 'Persona e simulazione generate con IA. Immagine illustrativa, non una garanzia di risultato.';

export const DISCLAIMER =
  'Persona e simulazione generate con IA. Immagine illustrativa: non è una previsione né una garanzia del risultato.';
