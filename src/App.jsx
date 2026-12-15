import { useEffect, useMemo, useState } from 'react';
import Landing from './components/Landing';
import { FunnelShell, PhotoStep, GoalStep, ContactStep, ProcessingStep, DoneStep } from './components/Funnel';
import { WEBHOOK_URL, WEBHOOK_SECRET, RATE_LIMIT_MINUTES, META_PIXEL_ID, pickHeadline } from './config';
import { isHoneypotTriggered, checkRateLimit, recordSubmission } from './utils/security';
import { initMetaPixel, trackPixelEvent } from './utils/pixel';
import { compressImageForUpload } from './utils/image';

// Helper per il tracciamento Meta Pixel: solo eventi tecnici, mai dati ricavati dalla foto
const trackEvent = (eventName, isCustom = true) => {
  trackPixelEvent(eventName, isCustom);
};

const ORDER = ['landing', 'photo', 'goal', 'contact', 'processing', 'done'];
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export default function App() {
  const headline = useMemo(pickHeadline, []);
  const [step, setStep] = useState('landing');
  const [photo, setPhoto] = useState(null); // { file, url }
  const [goal, setGoal] = useState('');
  const [afterUrl, setAfterUrl] = useState(null);
  const [lead, setLead] = useState({
    name: '',
    email: '',
    city: '',
    prefix: '+39',
    phone: '',
    privacy: false,
    marketing: false,
    website: '', // Honeypot anti-bot
    turnstileToken: '',
  });
  const [stage, setStage] = useState(0);

  useEffect(() => {
    initMetaPixel(META_PIXEL_ID);
    trackEvent('PageView', false);
  }, []);

  // Ogni passaggio è una voce di cronologia: il tasto "indietro" del telefono torna allo step precedente
  useEffect(() => {
    const onPop = (e) => {
      const target = e.state?.step ?? 'landing';
      // dopo l'invio non si torna nel form
      setStep((cur) => (cur === 'processing' || cur === 'done' ? cur : target));
    };
    window.history.replaceState({ step: 'landing' }, '');
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [step]);

  const go = (next) => {
    window.history.pushState({ step: next }, '');
    setStep(next);
  };
  const back = () => window.history.back();
  const exit = () => {
    const depth = ORDER.indexOf(step);
    if (depth > 0 && depth < 4) window.history.go(-depth);
    else setStep('landing');
  };

  const start = () => {
    trackEvent('SimulationStarted');
    go('photo');
  };

  const handlePhoto = (file) => {
    if (photo?.url) URL.revokeObjectURL(photo.url);
    setPhoto({ file, url: URL.createObjectURL(file) });
    trackEvent('PhotoUploaded');
    go('goal');
  };

  const handleGoal = (id) => {
    setGoal(id);
    setTimeout(() => go('contact'), 450);
  };

  const fullPhone = `${lead.prefix} ${lead.phone}`.replace(/\s+/g, ' ').trim();

  const handleSimulate = async () => {
    // 1. Cooldown / Rate Limiting per prevenire abusi ripetuti dallo stesso terminale
    const rateCheck = checkRateLimit(lead.phone, RATE_LIMIT_MINUTES);
    if (!rateCheck.allowed) {
      alert(
        `Hai già richiesto una simulazione pochi minuti fa. Attendi circa ${rateCheck.remainingMinutes} minuti prima di richiederne un'altra o controlla WhatsApp!`
      );
      return;
    }

    go('processing');
    trackEvent('Lead', false);
    setStage(0);
    setAfterUrl(null);

    // 2. Controllo Honeypot: se compilato, esegui silent drop senza chiamare Webhook / Replicate
    const isBot = isHoneypotTriggered(lead.website);

    let sendPromise = Promise.resolve();

    if (!isBot) {
      const sendToBackend = async () => {
        const formData = new FormData();
        formData.append('name', lead.name.trim().replace(/\s+/g, ' '));
        formData.append('email', lead.email.trim().toLowerCase());
        formData.append('city', lead.city.trim().replace(/\s+/g, ' '));
        formData.append('phone', `${lead.prefix}${lead.phone.replace(/\D/g, '')}`);
        formData.append('goal', goal);
        formData.append('privacy_consent', lead.privacy);
        formData.append('marketing_consent', lead.marketing);

        if (photo?.file) {
          const optimizedPhoto = await compressImageForUpload(photo.file);
          formData.append('photo', optimizedPhoto, optimizedPhoto.name || 'photo.jpg');
        }

        // Metadati di sicurezza per proxy Vercel / Make.com
        formData.append('honeypot', '');
        formData.append('secret_token', WEBHOOK_SECRET);
        if (lead.turnstileToken) {
          formData.append('turnstile_token', lead.turnstileToken);
        }
        formData.append('client_timestamp', new Date().toISOString());

        const proxyRes = await fetch('/api/submit', { method: 'POST', body: formData });
        if (proxyRes.status === 404 && import.meta.env.DEV && WEBHOOK_URL) {
          const devRes = await fetch(WEBHOOK_URL, { method: 'POST', body: formData });
          return devRes.json().catch(() => ({}));
        }
        if (!proxyRes.ok) {
          const errText = await proxyRes.text().catch(() => '');
          throw new Error(`Submit failed (${proxyRes.status}): ${errText}`);
        }
        return proxyRes.json().catch(() => ({}));
      };

      sendPromise = sendToBackend()
        .then((data) => {
          recordSubmission(lead.phone);
          if (data?.afterUrl) {
            setAfterUrl(data.afterUrl);
          }
        })
        .catch((e) => console.warn('Errore invio lead:', e));
    } else {
      console.warn('[Security] Bot intercettato tramite Honeypot. Invio Webhook bloccato (silent drop).');
    }

    // Gli stati sono pura UX: avanzano a tempo mentre la richiesta parte
    const stages = (async () => {
      await wait(1300);
      setStage(1);
      await wait(1300);
      setStage(2);
      await wait(1200);
      setStage(3);
      await wait(400);
    })();

    await Promise.all([sendPromise, stages]);
    trackEvent('SimulationCompleted');
    window.history.replaceState({ step: 'done' }, '');
    setStep('done');
  };

  if (step === 'landing') return <Landing headline={headline.text} onStart={start} />;

  // senza foto (es. tasto "avanti" del browser) si riparte dall'upload
  const view = (step === 'goal' || step === 'contact') && !photo ? 'photo' : step;

  return (
    <FunnelShell step={view} onBack={back} onExit={exit}>
      {view === 'photo' && <PhotoStep onPhoto={handlePhoto} />}
      {view === 'goal' && (
        <GoalStep photoUrl={photo?.url} goal={goal} onChangePhoto={back} onPick={handleGoal} />
      )}
      {view === 'contact' && (
        <ContactStep
          photoUrl={photo?.url}
          goal={goal}
          lead={lead}
          setLead={setLead}
          onEdit={back}
          onSubmit={handleSimulate}
        />
      )}
      {step === 'processing' && <ProcessingStep photoUrl={photo?.url} stage={stage} />}
      {step === 'done' && (
        <DoneStep
          name={lead.name}
          phone={fullPhone}
          beforeUrl={photo?.url}
          afterUrl={afterUrl}
        />
      )}
    </FunnelShell>
  );
}
