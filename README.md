# Before One — Landing & Funnel

Landing page e funnel a 5 step per l'acquisizione lead di **Before One** (Irresistibili Difetti).

## Sviluppo locale

```bash
npm install
cp .env.example .env.local
npm run dev
```

## Variabili d'ambiente (Vercel / `.env.local`)

| Variabile | Obbligatoria | Descrizione |
|---|---|---|
| `VITE_WEBHOOK_URL` | Sì | URL Webhook di Make.com (`multipart/form-data`) |
| `VITE_WEBHOOK_SECRET` | Consigliata | Chiave condivisa inviata nel campo `secret_token` |
| `VITE_BOOKING_URL` | Sì | URL reale del calendario prenotazione nello step finale |
| `VITE_META_PIXEL_ID` | Opzionale | ID Meta Pixel (eventi solo tecnici, zero dati dalla foto) |
| `VITE_TURNSTILE_SITE_KEY` | Opzionale | Site Key Cloudflare Turnstile nello step contatti |
| `VITE_PRIVACY_URL` | Opzionale | Override link Privacy Policy |
| `VITE_COOKIE_URL` | Opzionale | Override link Cookie Policy |

## Payload inviato al Webhook Make.com

Il frontend invia una richiesta `POST` con `FormData` (`multipart/form-data`):

- `name`: nome utente
- `phone`: prefisso + numero (solo cifre, es. `+393331234567`)
- `goal`: zona scelta (`Pancia`, `Girovita`, `Fianchi`, `Gambe`, `Silhouette generale`)
- `privacy_consent`: `"true"` / `"false"`
- `marketing_consent`: `"true"` / `"false"`
- `photo`: file immagine validato (min 30 KB, max 15 MB, min 250x350 px)
- `honeypot`: stringa vuota (se popolato, la richiesta viene bloccata lato client)
- `secret_token`: valore di `VITE_WEBHOOK_SECRET`
- `turnstile_token`: token Cloudflare Turnstile (presente se `VITE_TURNSTILE_SITE_KEY` è configurato)
- `client_timestamp`: timestamp ISO-8601

## Test, Lint e Build

```bash
npm test
npm run lint
npm run build
```
