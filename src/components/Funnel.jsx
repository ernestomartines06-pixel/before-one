import { useRef, useState } from 'react';
import { Camera, Check, ChevronLeft, X, Lock, Loader2 } from 'lucide-react';
import { GOALS, BOOKING_URL, PRIVACY_URL, TURNSTILE_SITE_KEY } from '../config';
import { WhatsAppIcon } from './icons';
import Turnstile from './Turnstile';
import CompareSlider from './CompareSlider';
import { validateImageFile, validateName, validateEmail, validatePhone } from '../utils/security';

const PROGRESS = [
  { id: 'photo', label: 'Foto' },
  { id: 'goal', label: 'Obiettivo' },
  { id: 'contact', label: 'WhatsApp' },
];

const MAX_BYTES = 15 * 1024 * 1024;

export function FunnelShell({ step, onBack, onExit, children }) {
  const index = PROGRESS.findIndex((p) => p.id === step);
  const showProgress = index !== -1;
  return (
    <div className="funnel">
      <header className="funnel-bar">
        {showProgress ? (
          <button type="button" className="icon-btn" onClick={onBack} aria-label="Indietro">
            <ChevronLeft aria-hidden="true" />
          </button>
        ) : (
          <span className="icon-btn-spacer" />
        )}
        {showProgress && (
          <ol className="progress" aria-label={`Passaggio ${index + 1} di ${PROGRESS.length}`}>
            {PROGRESS.map((p, i) => (
              <li key={p.id} className={i < index ? 'is-done' : i === index ? 'is-current' : ''}>
                <span className="progress-bar" />
                <span className="progress-label">{p.label}</span>
              </li>
            ))}
          </ol>
        )}
        {step !== 'processing' ? (
          <button type="button" className="icon-btn" onClick={onExit} aria-label="Chiudi e torna alla pagina">
            <X aria-hidden="true" />
          </button>
        ) : (
          <span className="icon-btn-spacer" />
        )}
      </header>
      <main className="funnel-body">{children}</main>
    </div>
  );
}

export function PhotoStep({ onPhoto }) {
  const inputRef = useRef(null);
  const [error, setError] = useState('');
  const [validating, setValidating] = useState(false);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setError('');
    setValidating(true);
    const check = await validateImageFile(file, MAX_BYTES);
    setValidating(false);

    if (!check.valid) {
      setError(check.error);
      return;
    }

    onPhoto(file);
  };

  return (
    <div className="fstep">
      <h1 className="h2">Carica la tua foto</h1>
      <p className="fstep-sub">Per una simulazione credibile serve una foto a figura intera, come questa.</p>

      <div className="examples">
        <figure className="ex ex--ok">
          <div className="ex-frame">
            <img src="/media/ex-ok.webp" alt="Esempio corretto: donna in piedi, frontale, a figura intera" />
            <span className="ex-guide" aria-hidden="true" />
            <span className="ex-badge ex-badge--ok" aria-hidden="true"><Check strokeWidth={3} /></span>
          </div>
          <figcaption>Così va bene</figcaption>
        </figure>
        <div className="ex-bad">
          {[
            ['/media/ex-selfie.webp', 'Selfie', 'Esempio da evitare: selfie con il braccio alzato'],
            ['/media/ex-cropped.webp', 'Foto tagliata', 'Esempio da evitare: figura tagliata a metà'],
            ['/media/ex-baggy.webp', 'Vestiti larghi', 'Esempio da evitare: tuta molto larga che nasconde la figura'],
          ].map(([src, label, alt]) => (
            <figure className="ex" key={label}>
              <div className="ex-frame">
                <img src={src} alt={alt} />
                <span className="ex-badge" aria-hidden="true"><X strokeWidth={3} /></span>
              </div>
              <figcaption>{label}</figcaption>
            </figure>
          ))}
        </div>
      </div>

      <ul className="checks">
        <li><Check aria-hidden="true" />Figura intera e frontale</li>
        <li><Check aria-hidden="true" />Solo tu nella foto</li>
        <li><Check aria-hidden="true" />Vestiti aderenti o normali</li>
        <li><Check aria-hidden="true" />Buona luce</li>
      </ul>

      <input ref={inputRef} type="file" accept="image/*" className="sr-only" onChange={handleFile} tabIndex={-1} />

      <div className="fstep-action">
        {error && <p className="field-error" role="alert">{error}</p>}
        <button
          type="button"
          className="btn btn-primary btn-block"
          onClick={() => inputRef.current?.click()}
          disabled={validating}
        >
          {validating ? (
            <>
              <Loader2 className="animate-spin" aria-hidden="true" />
              Verifica foto in corso…
            </>
          ) : (
            <>
              <Camera aria-hidden="true" />
              Carica la mia foto
            </>
          )}
        </button>
        <p className="micro micro--lock">
          <Lock aria-hidden="true" />
          La foto resta sul tuo telefono finché non confermi l’invio. Servizio riservato ai maggiorenni.
        </p>
      </div>
    </div>
  );
}

export function GoalStep({ photoUrl, goal, onChangePhoto, onPick }) {
  const [hover, setHover] = useState(null);
  const shown = GOALS.find((g) => g.id === (hover ?? goal));

  return (
    <div className="fstep">
      <div className="photo-chip">
        <img src={photoUrl} alt="La tua foto" />
        <span>Foto caricata</span>
        <button type="button" className="link" onClick={onChangePhoto}>Cambia</button>
      </div>

      <h1 className="h2">Su cosa vorresti vedere il cambiamento maggiore?</h1>

      <div className="goal">
        <div className="goal-figure" aria-hidden="true">
          <img src="/media/hero-poster.webp" alt="" />
          {shown && (
            <span
              className="goal-zone"
              style={{
                top: `${shown.zone.top}%`,
                height: `${shown.zone.height}%`,
                left: `${shown.zone.left}%`,
                width: `${shown.zone.width}%`,
              }}
            />
          )}
        </div>
        <div className="goal-options" role="radiogroup" aria-label="Zona da simulare">
          {GOALS.map((g) => (
            <button
              key={g.id}
              type="button"
              role="radio"
              aria-checked={goal === g.id}
              className="option"
              onClick={() => onPick(g.id)}
              onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(g.id)}
              onPointerLeave={() => setHover(null)}
            >
              <span className="option-dot" aria-hidden="true" />
              {g.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function ContactStep({ photoUrl, goal, lead, setLead, onEdit, onSubmit }) {
  const [touched, setTouched] = useState({});
  const nameValidation = validateName(lead.name);
  const emailValidation = validateEmail(lead.email);
  const phoneValidation = validatePhone(lead.prefix, lead.phone);
  const nameOk = nameValidation.valid;
  const emailOk = emailValidation.valid;
  const phoneOk = phoneValidation.valid;
  const turnstileOk = !TURNSTILE_SITE_KEY || Boolean(lead.turnstileToken);
  const valid = nameOk && emailOk && phoneOk && lead.privacy && turnstileOk;
  const set = (k) => (e) => setLead({ ...lead, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const blur = (k) => () => setTouched((t) => ({ ...t, [k]: true }));

  const submit = (e) => {
    e.preventDefault();
    setTouched({ name: true, email: true, phone: true, privacy: true, turnstile: true });
    if (valid) onSubmit();
  };

  return (
    <form className="fstep" onSubmit={submit} noValidate>
      {/* Campo Honeypot anti-bot: invisibile per gli umani, compilato solo da scraper/bot */}
      <div
        style={{
          position: 'absolute',
          left: '-9999px',
          top: '-9999px',
          opacity: 0,
          height: 0,
          width: 0,
          overflow: 'hidden',
          pointerEvents: 'none',
        }}
        aria-hidden="true"
      >
        <label htmlFor="company_website_hp">Non compilare questo campo</label>
        <input
          id="company_website_hp"
          type="text"
          name="company_website_hp"
          tabIndex={-1}
          autoComplete="off"
          value={lead.website || ''}
          onChange={set('website')}
        />
      </div>

      <div className="ready-card">
        <div className="ready-photo">
          <img src={photoUrl} alt="La tua foto" />
          <span className="scan" aria-hidden="true" />
        </div>
        <div className="ready-text">
          <p><strong>Foto pronta</strong></p>
          <p>Zona: {goal}</p>
          <button type="button" className="link" onClick={onEdit}>Modifica</button>
        </div>
      </div>

      <h1 className="h2">La tua simulazione è quasi pronta.</h1>
      <p className="fstep-sub">Dove vuoi riceverla?</p>

      <div className="fields">
        <label className="field">
          <span className="field-label">Nome e cognome</span>
          <input
            type="text"
            autoComplete="name"
            placeholder="Es. Giulia Rossi"
            value={lead.name}
            onChange={set('name')}
            onBlur={blur('name')}
            aria-invalid={touched.name && !nameOk}
          />
          {touched.name && !nameOk && (
            <span className="field-error">{nameValidation.error || 'Inserisci nome e cognome.'}</span>
          )}
        </label>

        <label className="field">
          <span className="field-label">Email</span>
          <input
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="nome@esempio.it"
            value={lead.email}
            onChange={set('email')}
            onBlur={blur('email')}
            aria-invalid={touched.email && !emailOk}
          />
          {touched.email && !emailOk && (
            <span className="field-error">{emailValidation.error || 'Inserisci un’email valida.'}</span>
          )}
        </label>

        <div className="field">
          <label className="field-label" htmlFor="phone">Numero WhatsApp</label>
          <div className="phone">
            <input
              className="phone-prefix"
              type="tel"
              aria-label="Prefisso internazionale"
              value={lead.prefix}
              onChange={set('prefix')}
              onBlur={blur('phone')}
            />
            <input
              id="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel-national"
              placeholder="333 123 4567"
              value={lead.phone}
              onChange={set('phone')}
              onBlur={blur('phone')}
              aria-invalid={touched.phone && !phoneOk}
            />
          </div>
          {touched.phone && !phoneOk && (
            <span className="field-error">
              {phoneValidation.error || 'Controlla il numero: servono prefisso e almeno 6 cifre.'}
            </span>
          )}
        </div>
      </div>

      {TURNSTILE_SITE_KEY && (
        <>
          <Turnstile
            siteKey={TURNSTILE_SITE_KEY}
            onVerify={(token) => setLead((prev) => ({ ...prev, turnstileToken: token }))}
            onError={() => console.warn('[Turnstile] Verifica challenge fallita')}
            onExpire={() => setLead((prev) => ({ ...prev, turnstileToken: '' }))}
          />
          {touched.turnstile && !lead.turnstileToken && (
            <p className="field-error">Attendi il completamento della verifica di sicurezza.</p>
          )}
        </>
      )}

      <div className="consents">
        <label className="consent">
          <input type="checkbox" checked={lead.privacy} onChange={set('privacy')} />
          <span className="box" aria-hidden="true"><Check strokeWidth={3} /></span>
          <span>
            Ho letto l’<a href={PRIVACY_URL} target="_blank" rel="noreferrer">informativa privacy</a> relativa
            all’elaborazione della mia immagine e all’erogazione del servizio. <em>Obbligatorio</em>
          </span>
        </label>
        {touched.privacy && !lead.privacy && (
          <p className="field-error">Per creare la simulazione serve la presa visione dell’informativa.</p>
        )}
        <label className="consent">
          <input type="checkbox" checked={lead.marketing} onChange={set('marketing')} />
          <span className="box" aria-hidden="true"><Check strokeWidth={3} /></span>
          <span>
            Acconsento a ricevere tramite WhatsApp comunicazioni, informazioni e offerte di Irresistibili
            Difetti. <em>Facoltativo</em>
          </span>
        </label>
      </div>

      <div className="fstep-action">
        <button type="submit" className="btn btn-primary btn-block" aria-disabled={!valid}>
          <WhatsAppIcon className="wa-in-btn" />
          Mandami il mio prima e dopo
        </button>
        <p className="micro">Senza il consenso facoltativo ti scriviamo solo per inviarti la simulazione.</p>
      </div>
    </form>
  );
}

const STAGES = ['Analisi dell’immagine', 'Elaborazione della silhouette', 'Creazione della simulazione'];

export function ProcessingStep({ photoUrl, stage }) {
  return (
    <div className="fstep fstep--center">
      <div className="proc-photo">
        <img src={photoUrl} alt="La tua foto in elaborazione" />
        <span className="scan scan--slow" aria-hidden="true" />
      </div>
      <h1 className="h2" aria-live="polite">Stiamo creando la tua simulazione…</h1>
      <ol className="stages">
        {STAGES.map((s, i) => (
          <li key={s} className={i < stage ? 'is-done' : i === stage ? 'is-active' : ''}>
            <span className="stage-mark" aria-hidden="true">{i < stage && <Check strokeWidth={3} />}</span>
            {s}
          </li>
        ))}
      </ol>
      <p className="micro">L’elaborazione richiede in genere 15–25 secondi. Non chiudere la pagina.</p>
    </div>
  );
}

export function DoneStep({ name, phone, beforeUrl, afterUrl, onBook }) {
  const [previewFailed, setPreviewFailed] = useState(false);
  const isExternalBooking = /^https?:\/\//i.test(BOOKING_URL);
  const firstName = name.trim().split(' ')[0];
  const showCompare = Boolean(beforeUrl && afterUrl && !previewFailed);

  return (
    <div className="fstep fstep--center">
      {showCompare ? (
        <>
          <h1 className="h2">Ecco la tua simulazione, {firstName}.</h1>
          <p className="fstep-sub">
            Trascina la barra o usa la dissolvenza per confrontare prima e dopo. Riceverai una copia anche su WhatsApp al numero{' '}
            <strong className="nowrap">{phone}</strong>.
          </p>
          <CompareSlider
            beforeSrc={beforeUrl}
            afterSrc={afterUrl}
            allowFadeMode
            onImageError={() => setPreviewFailed(true)}
          />
        </>
      ) : (
        <>
          <span className="done-mark" aria-hidden="true"><Check strokeWidth={2.5} /></span>
          <h1 className="h2">Fatto, {firstName}.</h1>
          <p className="fstep-sub">
            La tua simulazione arriverà su WhatsApp al numero <strong className="nowrap">{phone}</strong>.
          </p>
        </>
      )}

      <div className="bridge">
        <h2 className="h3">Vuoi scoprire se Before One è adatto al tuo caso?</h2>
        <p>Prenota un’analisi con il nostro team: capirai insieme a noi cosa è realistico per te.</p>
        <a
          className="btn btn-primary btn-block"
          href={BOOKING_URL}
          onClick={onBook}
          {...(isExternalBooking ? { target: '_blank', rel: 'noreferrer' } : {})}
        >
          Prenota la tua analisi
        </a>
      </div>
    </div>
  );
}
