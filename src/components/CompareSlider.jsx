import { useEffect, useRef, useState } from 'react';
import { DISCLAIMER } from '../config';

export default function CompareSlider({
  beforeSrc,
  afterSrc,
  beforeAlt = 'Prima: la foto di partenza',
  afterAlt = 'Simulazione: risultato illustrativo',
  allowFadeMode = false,
  caption = DISCLAIMER,
  className = '',
  onImageError,
}) {
  const [pos, setPos] = useState(50);
  const [mode, setMode] = useState('slider'); // 'slider' | 'fade'
  const [fadeShowAfter, setFadeShowAfter] = useState(true);
  const stageRef = useRef(null);
  const dragging = useRef(false);

  useEffect(() => {
    if (!allowFadeMode || mode !== 'fade') return;
    setFadeShowAfter(true);
    const interval = setInterval(() => {
      setFadeShowAfter((prev) => !prev);
    }, 2200);
    return () => clearInterval(interval);
  }, [allowFadeMode, mode]);

  // trascinamento ovunque sull'immagine; il range resta per tastiera e screen reader
  const moveTo = (clientX) => {
    const r = stageRef.current?.getBoundingClientRect();
    if (!r || !r.width) return;
    setPos(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)));
  };

  const onDown = (e) => {
    if (mode !== 'slider') return;
    dragging.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    moveTo(e.clientX);
  };
  const onMove = (e) => mode === 'slider' && dragging.current && moveTo(e.clientX);
  const onUp = () => {
    dragging.current = false;
  };

  const hasCustomImages = Boolean(beforeSrc && afterSrc);

  return (
    <figure className={`compare ${hasCustomImages ? 'compare--result' : ''} ${className}`.trim()} style={{ '--pos': `${pos}%` }}>
      {allowFadeMode && (
        <div className="compare-modes" role="group" aria-label="Modalità di confronto">
          <button
            type="button"
            className={`compare-mode-btn ${mode === 'slider' ? 'is-active' : ''}`}
            onClick={() => setMode('slider')}
          >
            Slider
          </button>
          <button
            type="button"
            className={`compare-mode-btn ${mode === 'fade' ? 'is-active' : ''}`}
            onClick={() => setMode('fade')}
          >
            Dissolvenza
          </button>
        </div>
      )}

      <div
        className={`compare-stage ${mode === 'fade' ? 'is-fade' : ''}`}
        ref={stageRef}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onClick={() => mode === 'fade' && setFadeShowAfter((prev) => !prev)}
      >
        {hasCustomImages ? (
          <>
            <img
              src={afterSrc}
              alt={afterAlt}
              className="compare-layer"
              onError={onImageError}
            />
            <img
              src={beforeSrc}
              alt={beforeAlt}
              className={`compare-layer ${mode === 'slider' ? 'compare-before' : 'compare-fade-before'} ${mode === 'fade' && fadeShowAfter ? 'is-hidden' : ''}`}
            />
          </>
        ) : (
          <>
            <picture>
              <source srcSet="/media/detail-after.webp" type="image/webp" />
              <img src="/media/detail-after.jpg" alt="Simulazione: girovita e fianchi più definiti" loading="lazy" />
            </picture>
            <picture className={mode === 'slider' ? 'compare-before' : `compare-fade-before ${fadeShowAfter ? 'is-hidden' : ''}`}>
              <source srcSet="/media/detail-before.webp" type="image/webp" />
              <img src="/media/detail-before.jpg" alt="Prima: la foto di partenza" loading="lazy" />
            </picture>
          </>
        )}

        {mode === 'slider' ? (
          <>
            <span className="compare-line" aria-hidden="true">
              <span className="compare-knob">
                <svg viewBox="0 0 24 24"><path d="M9 6l-6 6 6 6M15 6l6 6-6 6" /></svg>
              </span>
            </span>

            <span className="compare-tag compare-tag--before" aria-hidden="true">Prima</span>
            <span className="compare-tag compare-tag--after" aria-hidden="true">Simulazione</span>

            <input
              className="sr-only"
              type="range"
              min="0"
              max="100"
              value={pos}
              onChange={(e) => setPos(Number(e.target.value))}
              aria-label="Sposta per confrontare prima e simulazione"
            />
          </>
        ) : (
          <span
            className={`compare-tag ${fadeShowAfter ? 'compare-tag--after' : 'compare-tag--before'}`}
            aria-live="polite"
          >
            {fadeShowAfter ? 'Simulazione' : 'Prima'}
          </span>
        )}
      </div>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}
