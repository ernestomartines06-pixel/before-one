# Before One — Landing & Funnel

Landing page e funnel a 5 step per l'acquisizione lead di **Before One** (Irresistibili Difetti).

## Sviluppo locale

```bash
npm install
cp .env.example .env.local
npm run dev
```

*(Per testare in locale anche la Serverless Function `/api/submit`, usa `npx vercel dev`.)*

## Variabili d'ambiente su Vercel

| Variabile | Tipo su Vercel | Descrizione |
|---|---|---|
| `WEBHOOK_URL` *(o `VITE_WEBHOOK_URL`)* | Secret / Config | URL Webhook Make.com chiamato server-side da `/api/submit` |
| `WEBHOOK_SECRET` *(o `VITE_WEBHOOK_SECRET`)* | Secret / Config | Chiave condivisa inviata nel campo `secret_token` |
| `TURNSTILE_SECRET_KEY` | **Secret** | Secret Key Cloudflare Turnstile verificata lato server in `/api/submit` |
| `VITE_TURNSTILE_SITE_KEY` | Config | Site Key Cloudflare Turnstile nel form contatti |
| `VITE_BOOKING_URL` | Config | URL reale del calendario prenotazione nello step finale |
| `VITE_META_PIXEL_ID` | Config | ID Meta Pixel (eventi solo tecnici, zero dati dalla foto) |
| `VITE_PRIVACY_URL` | Config | Override link Privacy Policy |
| `VITE_COOKIE_URL` | Config | Override link Cookie Policy |

## Architettura invio (`/api/submit`)

1. Il browser ridimensiona/comprime la foto lato client (max 1600px JPEG, senza EXIF) e invia il `FormData` in same-origin a `POST /api/submit`.
2. La Vercel Serverless Function (`api/submit.js`) verifica l'honeypot e il token Cloudflare Turnstile (se `TURNSTILE_SECRET_KEY` è configurato), poi inoltra server-to-server a Make.com (`multipart/form-data`) evitando blocchi CORS/WAF sui browser degli utenti.

## Test, Lint e Build

```bash
npm test
npm run lint
npm run build
```
