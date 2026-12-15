/**
 * Utility di sicurezza, validazione e protezione anti-bot / anti-abuso.
 */

/**
 * Verifica se un campo honeypot è stato compilato da un bot.
 * Se contiene anche un solo carattere, la richiesta è considerata bot.
 */
export function isHoneypotTriggered(value) {
  if (!value) return false;
  return String(value).trim().length > 0;
}

/**
 * Valida nome e cognome dell'utente per prevenire spam, iniezioni o stringhe incomplete.
 */
export function validateName(name) {
  if (!name || typeof name !== 'string') return { valid: false, error: 'Scrivi nome e cognome.' };
  const trimmed = name.trim().replace(/\s+/g, ' ');

  if (trimmed.length < 4) {
    return { valid: false, error: 'Inserisci nome e cognome.' };
  }
  if (trimmed.length > 80) {
    return { valid: false, error: 'Nome e cognome sono troppo lunghi.' };
  }

  // Rifiuto URL, link o caratteri sospetti tipici di spambot
  const spamRegex = /(https?:\/\/|www\.|\.com|\.it|\.ru|\.xyz|<|>|\{|\}|bit\.ly|t\.me|@)/i;
  if (spamRegex.test(trimmed)) {
    return { valid: false, error: 'Inserisci solo nome e cognome reali (senza link o simboli).' };
  }

  // Niente numeri in nome e cognome
  if (/\d/.test(trimmed)) {
    return { valid: false, error: 'Nome e cognome non possono contenere numeri.' };
  }

  // Consenti solo lettere (anche accentate), spazi, apostrofi e trattini
  if (!/^[\p{L}'’.\-\s]+$/u.test(trimmed)) {
    return { valid: false, error: 'Inserisci solo lettere per nome e cognome.' };
  }

  const parts = trimmed.split(' ').filter(Boolean);
  if (parts.length < 2) {
    return { valid: false, error: 'Inserisci sia il nome che il cognome.' };
  }

  // Ogni parte deve contenere almeno una lettera
  if (parts.some((p) => !/\p{L}/u.test(p))) {
    return { valid: false, error: 'Inserisci nome e cognome validi.' };
  }

  return { valid: true, error: null };
}

/**
 * Valida l'indirizzo email dell'utente.
 */
export function validateEmail(email) {
  if (!email || typeof email !== 'string') return { valid: false, error: 'Inserisci la tua email.' };
  const trimmed = email.trim();

  if (trimmed.length > 120) {
    return { valid: false, error: 'L’indirizzo email è troppo lungo.' };
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!emailRegex.test(trimmed)) {
    return { valid: false, error: 'Controlla l’indirizzo email (es. nome@esempio.it).' };
  }

  return { valid: true, error: null };
}

/**
 * Valida la città dell'utente (testo libero, senza numeri o link).
 */
export function validateCity(city) {
  if (!city || typeof city !== 'string') return { valid: false, error: 'Inserisci la tua città.' };
  const trimmed = city.trim().replace(/\s+/g, ' ');

  if (trimmed.length < 2) {
    return { valid: false, error: 'Inserisci una città valida.' };
  }
  if (trimmed.length > 80) {
    return { valid: false, error: 'Il nome della città è troppo lungo.' };
  }

  const spamRegex = /(https?:\/\/|www\.|\.com|\.it|\.ru|\.xyz|<|>|\{|\}|bit\.ly|t\.me|@)/i;
  if (spamRegex.test(trimmed)) {
    return { valid: false, error: 'Inserisci solo il nome della città (senza link o simboli).' };
  }

  if (/\d/.test(trimmed)) {
    return { valid: false, error: 'La città non può contenere numeri.' };
  }

  if (!/^[\p{L}'’.\-\s()]+$/u.test(trimmed) || (trimmed.match(/\p{L}/gu) || []).length < 2) {
    return { valid: false, error: 'Inserisci una città valida.' };
  }

  return { valid: true, error: null };
}

/**
 * Valida il numero di telefono, con controlli avanzati anti-civetta e prefisso italiano.
 */
export function validatePhone(prefix, phone) {
  if (!phone) return { valid: false, error: 'Inserisci il tuo numero WhatsApp.' };
  const cleanDigits = String(phone).replace(/\D/g, '');

  if (cleanDigits.length < 6 || cleanDigits.length > 14) {
    return { valid: false, error: 'Controlla il numero: servono almeno 6 cifre.' };
  }

  // Rifiuto di sequenze fittizie o ripetute (es. 000000000, 11111111, 123456789)
  const isAllSameDigit = /^(\d)\1+$/.test(cleanDigits);
  if (isAllSameDigit) {
    return { valid: false, error: 'Inserisci un numero di cellulare valido.' };
  }

  const dummyNumbers = ['123456789', '1234567890', '987654321', '0123456789'];
  if (dummyNumbers.includes(cleanDigits)) {
    return { valid: false, error: 'Inserisci un numero di cellulare valido.' };
  }

  // Controlli specifici per numeri italiani (+39)
  const isItalian = !prefix || prefix === '+39' || prefix === '0039' || prefix === '39';
  if (isItalian) {
    // Un cellulare italiano ha 9 o 10 cifre e inizia solitamente per 3
    if (cleanDigits.length < 9 || cleanDigits.length > 11) {
      return { valid: false, error: 'Un numero di cellulare italiano deve avere 9 o 10 cifre.' };
    }
    if (!cleanDigits.startsWith('3')) {
      return {
        valid: false,
        error: 'Il numero di cellulare per ricevere WhatsApp deve iniziare per 3.',
      };
    }
  }

  return { valid: true, error: null };
}

/**
 * Valida client-side il file immagine caricato:
 * - MIME-type reale
 * - Dimensione file (min 30 KB per scartare placeholder/file corrotti, max 15 MB)
 * - Risoluzione effettiva in pixel (width >= 250, height >= 350)
 */
export async function validateImageFile(file, maxBytes = 15 * 1024 * 1024) {
  if (!file) {
    return { valid: false, error: 'Nessun file selezionato.' };
  }

  const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/jpg'];
  const isTypeOk = validTypes.includes(file.type.toLowerCase()) || file.type.startsWith('image/');
  if (!isTypeOk) {
    return { valid: false, error: 'Il file scelto non è un’immagine. Scegli una foto JPG, PNG o HEIC.' };
  }

  // Scarta file minuscoli (< 30 KB) che sono tipicamente icone, immagini corrotte o dummy bot
  if (file.size < 30 * 1024) {
    return {
      valid: false,
      error: 'La foto è troppo piccola o a bassa qualità. Carica una foto scattata con il telefono.',
    };
  }

  if (file.size > maxBytes) {
    return {
      valid: false,
      error: 'La foto supera i 15 MB. Scegline una più leggera o scattane una nuova.',
    };
  }

  // Verifica dimensioni effettive in pixel (asincrono via Image)
  return new Promise((resolve) => {
    try {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(url);
        if (img.naturalWidth < 250 || img.naturalHeight < 350) {
          resolve({
            valid: false,
            error: 'La foto ha una risoluzione troppo bassa per creare una simulazione (min 250x350 px).',
          });
        } else {
          resolve({ valid: true, error: null, dimensions: { w: img.naturalWidth, h: img.naturalHeight } });
        }
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        resolve({ valid: false, error: 'Impossibile leggere l’immagine. Il file potrebbe essere danneggiato.' });
      };
      img.src = url;
    } catch {
      // In ambienti in cui Image non è supportato (es. SSR/Node), accetta il file
      resolve({ valid: true, error: null });
    }
  });
}

/**
 * Gestione Cooldown / Rate Limiting locale tramite localStorage.
 * Impedisce spam di simulazioni dallo stesso browser/numero.
 */
const STORAGE_KEY = '_bo_sim_session';

export function checkRateLimit(phone, cooldownMinutes = 15) {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { allowed: true, remainingMinutes: 0 };

    const data = JSON.parse(raw);
    const now = Date.now();
    const elapsedMinutes = (now - Number(data.timestamp || 0)) / (60 * 1000);

    if (elapsedMinutes < cooldownMinutes) {
      const remaining = Math.ceil(cooldownMinutes - elapsedMinutes);
      return { allowed: false, remainingMinutes: remaining };
    }
  } catch {
    // Se localStorage è bloccato o non disponibile, non bloccare l'utente
  }
  return { allowed: true, remainingMinutes: 0 };
}

export function recordSubmission(phone) {
  try {
    const cleanPhone = String(phone).replace(/\D/g, '');
    const data = {
      timestamp: Date.now(),
      phoneLast4: cleanPhone.slice(-4),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Fail-safe
  }
}
