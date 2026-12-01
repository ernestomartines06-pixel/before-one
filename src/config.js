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

// Zone selezionabili nello step obiettivo, con l'area evidenziata sulla figura (in % dell'immagine)
export const GOALS = [
  { id: 'Pancia', label: 'Pancia', zone: { top: 42.5, height: 12, left: 33, width: 34 } },
  { id: 'Girovita', label: 'Girovita', zone: { top: 40, height: 9, left: 30, width: 40 } },
  { id: 'Fianchi', label: 'Fianchi', zone: { top: 50.5, height: 10, left: 28, width: 44 } },
  { id: 'Gambe', label: 'Gambe', zone: { top: 60, height: 34, left: 30, width: 40 } },
  { id: 'Silhouette generale', label: 'Silhouette generale', zone: { top: 9, height: 86, left: 21, width: 58 } },
];

export const DISCLAIMER_SHORT = 'Persona e simulazione generate con IA. Immagine illustrativa, non una garanzia di risultato.';

export const DISCLAIMER =
  'Persona e simulazione generate con IA. Immagine illustrativa: non è una previsione né una garanzia del risultato.';
