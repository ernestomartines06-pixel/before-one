import { useEffect, useRef, useState } from 'react';
import { DISCLAIMER_SHORT } from '../config';

// Timeline di /media/hero.mp4 (secondi): prima fermo, trasformazione, dopo fermo, dissolvenza al prima
const MORPH_START = 1.4;
const MORPH_END = 3.6;
const FADE_START = 5.8;
const DURATION = 6.4;
const smooth = (t) => t * t * (3 - 2 * t);

function progressAt(t) {
  if (t < MORPH_START) return 0;
  if (t < MORPH_END) return smooth((t - MORPH_START) / (MORPH_END - MORPH_START));
  if (t < FADE_START) return 1;
  return 1 - Math.min(1, (t - FADE_START) / (DURATION - FADE_START));
}

export default function HeroVisual() {
  const videoRef = useRef(null);
  const segRef = useRef(null);
  const wrapRef = useRef(null);
  const modeRef = useRef('auto'); // 'auto' = loop, 'manual' = guidato dal toggle
  const [active, setActive] = useState('before');
  const [staticMode, setStaticMode] = useState(false); // niente video: riduci animazioni o autoplay bloccato

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const video = videoRef.current;
    if (reduce) {
      setStaticMode(true);
      return;
    }
    let raf;
    const tick = () => {
      const t = video.currentTime;
      const p = progressAt(t);
      segRef.current?.style.setProperty('--p', p.toFixed(3));
      setActive(p >= 0.5 ? 'after' : 'before');
      if (modeRef.current === 'manual' && t >= MORPH_END) video.pause();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    video.play().catch(() => setStaticMode(true));

    // Il loop gira solo quando l'hero è visibile
    const io = new IntersectionObserver(([entry]) => {
      if (modeRef.current !== 'auto') return;
      if (entry.isIntersecting) video.play().catch(() => {});
      else video.pause();
    });
    io.observe(wrapRef.current);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, []);

  const show = (which) => {
    if (staticMode) {
      setActive(which);
      segRef.current?.style.setProperty('--p', which === 'after' ? '1' : '0');
      return;
    }
    const video = videoRef.current;
    modeRef.current = 'manual';
    video.loop = false;
    if (which === 'after') {
      video.currentTime = MORPH_START;
      video.play().catch(() => {});
    } else {
      video.pause();
      video.currentTime = 0.4;
    }
  };

  return (
    <div className="hero-visual" ref={wrapRef}>
      <div className="hero-figure">
        {staticMode ? (
          <>
            <img src="/media/hero-poster.webp" alt="Donna a figura intera, foto di partenza" />
            <img
              src="/media/after-full.webp"
              alt="La stessa donna nella simulazione, con il girovita più definito"
              className={`hero-after ${active === 'after' ? 'is-on' : ''}`}
            />
          </>
        ) : (
          <video
            ref={videoRef}
            muted
            loop
            playsInline
            preload="auto"
            poster="/media/hero-poster.webp"
            aria-label="Simulazione: la stessa donna prima e dopo, cambia solo il girovita"
          >
            <source src="/media/hero.mp4" type="video/mp4" />
          </video>
        )}
      </div>

      <div className="seg" ref={segRef} role="group" aria-label="Confronta prima e simulazione">
        <span className="seg-thumb" aria-hidden="true" />
        <button type="button" aria-pressed={active === 'before'} onClick={() => show('before')}>
          Prima
        </button>
        <button type="button" aria-pressed={active === 'after'} onClick={() => show('after')}>
          Simulazione
        </button>
      </div>

      <p className="hero-disclaimer">{DISCLAIMER_SHORT}</p>
    </div>
  );
}
