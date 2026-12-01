import { useRef, useState } from 'react';
import { DISCLAIMER } from '../config';

export default function CompareSlider() {
  const [pos, setPos] = useState(50);
  const stageRef = useRef(null);
  const dragging = useRef(false);

  // trascinamento ovunque sull'immagine; il range resta per tastiera e screen reader
  const moveTo = (clientX) => {
    const r = stageRef.current.getBoundingClientRect();
    setPos(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)));
  };
  const onDown = (e) => {
    dragging.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    moveTo(e.clientX);
  };
  const onMove = (e) => dragging.current && moveTo(e.clientX);
  const onUp = () => {
    dragging.current = false;
  };

  return (
    <figure className="compare" style={{ '--pos': `${pos}%` }}>
      <div
        className="compare-stage"
        ref={stageRef}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
      >
        <picture>
          <source srcSet="/media/detail-after.webp" type="image/webp" />
          <img src="/media/detail-after.jpg" alt="Simulazione: girovita e fianchi più definiti" loading="lazy" />
        </picture>
        <picture className="compare-before">
          <source srcSet="/media/detail-before.webp" type="image/webp" />
          <img src="/media/detail-before.jpg" alt="Prima: la foto di partenza" loading="lazy" />
        </picture>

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
      </div>
      <figcaption>{DISCLAIMER}</figcaption>
    </figure>
  );
}
