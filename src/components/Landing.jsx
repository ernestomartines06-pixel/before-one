import { useEffect, useRef, useState } from 'react';
import { Lock, Ban, Timer, Ruler } from 'lucide-react';
import HeroVisual from './HeroVisual';
import CompareSlider from './CompareSlider';
import { Logo, WhatsAppIcon } from './icons';
import { PRIVACY_URL, COOKIE_URL } from '../config';

const REASSURANCE = 'Gratis, in circa un minuto, senza pagamenti.';

const STEPS = [
  {
    title: 'Carica una foto',
    text: 'Recente, frontale e a figura intera. Va benissimo anche scattata adesso.',
  },
  {
    title: 'Creiamo la simulazione',
    text: 'Lavoriamo solo sulla zona che scegli tu. Viso, posa e vestiti restano i tuoi.',
  },
  {
    title: 'La ricevi su WhatsApp',
    text: 'Il tuo prima e dopo affiancati, gratis, direttamente in chat.',
  },
];

const PROMISES = [
  { icon: Lock, title: 'Mai pubblica', text: 'Conservata in uno spazio privato, accessibile solo con link temporanei.' },
  { icon: Ban, title: 'Non addestra nessuna IA', text: 'La usiamo solo per creare la tua simulazione. Per nient’altro.' },
  { icon: Timer, title: 'Cancellata entro 72 ore', text: 'Dopo l’invio la foto originale viene eliminata in automatico.' },
  { icon: Ruler, title: 'Nessun numero sul tuo corpo', text: 'Niente pesi, percentuali o diagnosi. Solo un’immagine.' },
];

const FAQ = [
  {
    q: 'È davvero gratis?',
    a: 'Sì. La simulazione è gratuita e non ti chiediamo nessun dato di pagamento.',
  },
  {
    q: 'Il risultato è garantito?',
    a: 'No: è una simulazione illustrativa che ti aiuta a immaginare un possibile cambiamento. Cosa è realistico nel tuo caso lo valuti con il nostro team, se vuoi.',
  },
  {
    q: 'Che foto devo caricare?',
    a: 'Una foto recente in cui sei da sola, in piedi, frontale e a figura intera, con vestiti aderenti o normali e una buona luce.',
  },
  {
    q: 'Dopo devo prenotare qualcosa?',
    a: 'No. Ricevi la simulazione su WhatsApp e decidi tu se approfondire con un’analisi.',
  },
];

function Cta({ onStart, className = '', tabIndex }) {
  return (
    <button type="button" className={`btn btn-primary ${className}`} onClick={onStart} tabIndex={tabIndex}>
      Crea la mia simulazione
    </button>
  );
}

export default function Landing({ headline, onStart }) {
  const heroCtaRef = useRef(null);
  const finalRef = useRef(null);
  const [heroCtaVisible, setHeroCtaVisible] = useState(true);
  const [finalVisible, setFinalVisible] = useState(false);

  // Barra CTA fissa su mobile: compare quando la CTA dell'hero esce dallo schermo
  useEffect(() => {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.target === heroCtaRef.current) setHeroCtaVisible(e.isIntersecting);
        if (e.target === finalRef.current) setFinalVisible(e.isIntersecting);
      });
    });
    io.observe(heroCtaRef.current);
    io.observe(finalRef.current);
    return () => io.disconnect();
  }, []);

  const showDock = !heroCtaVisible && !finalVisible;

  return (
    <div className="landing">
      <section className="hero" aria-labelledby="hero-title">
        <header className="hero-bar">
          <Logo />
        </header>

        <div className="hero-copy">
          <h1 id="hero-title" className="display">{headline}</h1>
          <p className="hero-sub">
            Carica una foto a figura intera e ricevi su WhatsApp una simulazione realistica del tuo
            cambiamento.
          </p>
        </div>

        <HeroVisual />

        <div className="hero-action" ref={heroCtaRef}>
          <Cta onStart={onStart} />
          <p className="reassure">{REASSURANCE}</p>
        </div>
      </section>

      <section className="section section--mist" aria-labelledby="how-title">
        <div className="wrap">
          <h2 id="how-title" className="h2">Come funziona</h2>
          <ol className="steps">
            {STEPS.map((s, i) => (
              <li key={s.title} className="step">
                <span className="step-n" aria-hidden="true">{i + 1}</span>
                <div>
                  <h3 className="h3">{s.title}</h3>
                  <p>{s.text}</p>
                  {i === 2 && (
                    <div className="chat" aria-hidden="true">
                      <span className="chat-head"><WhatsAppIcon className="wa" /> Before One</span>
                      <div className="chat-bubble">
                        <div className="chat-pair">
                          <img src="/media/hero-poster.webp" alt="" loading="lazy" />
                          <img src="/media/after-full.webp" alt="" loading="lazy" />
                        </div>
                        <p>Ciao Giulia, ecco la simulazione che hai richiesto.</p>
                      </div>
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section section--studio" aria-labelledby="detail-title">
        <div className="wrap detail">
          <div className="detail-copy">
            <h2 id="detail-title" className="h2">Sempre tu. Cambia solo la silhouette.</h2>
            <p className="lead">
              Non ti trasformiamo in un’altra persona. La simulazione lavora in modo realistico sulla zona
              che scegli, così puoi immaginarti davvero.
            </p>
            <p className="hint">Trascina la linea per confrontare.</p>
          </div>
          <CompareSlider />
        </div>
      </section>

      <section className="section section--mist" aria-labelledby="privacy-title">
        <div className="wrap">
          <h2 id="privacy-title" className="h2">La tua foto resta tua.</h2>
          <ul className="promises">
            {PROMISES.map(({ icon: Icon, title, text }) => (
              <li key={title}>
                <Icon className="promise-icon" strokeWidth={1.6} aria-hidden="true" />
                <h3 className="h3">{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section section--paper" aria-labelledby="faq-title">
        <div className="wrap">
          <h2 id="faq-title" className="h2">Domande frequenti</h2>
          <div className="faq">
            {FAQ.map((f) => (
              <details key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--studio final" aria-labelledby="final-title" ref={finalRef}>
        <div className="wrap final-inner">
          <h2 id="final-title" className="display display--final">Ti basta una foto.</h2>
          <Cta onStart={onStart} />
          <p className="reassure">{REASSURANCE}</p>
        </div>
      </section>

      <footer className="footer">
        <div className="wrap footer-inner">
          <Logo />
          <p>Before One è un percorso di Irresistibili Difetti.</p>
          <p>
            Le immagini di questa pagina sono generate con IA e hanno scopo illustrativo. Le simulazioni non
            costituiscono una previsione o una garanzia del risultato reale.
          </p>
          <p className="footer-links">
            <a href={PRIVACY_URL} target="_blank" rel="noreferrer">Privacy policy</a>
            <a href={COOKIE_URL} target="_blank" rel="noreferrer">Cookie policy</a>
          </p>
        </div>
      </footer>

      <div className={`dock ${showDock ? 'is-on' : ''}`} aria-hidden={!showDock}>
        <Cta onStart={onStart} className="btn-block" tabIndex={showDock ? 0 : -1} />
      </div>
    </div>
  );
}
