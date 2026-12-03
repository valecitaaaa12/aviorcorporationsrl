import { useCallback, useEffect, useRef, useState } from 'react';

/* ============================================================
   Carousel — carrusel responsivo sin dependencias externas
   Autoplay, flechas, indicadores, swipe táctil y pausa on hover
   ============================================================ */

export default function Carousel({ slides = [], interval = 4500, className = '' }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStart = useRef(null);
  const total = slides.length;

  const go = useCallback((i) => {
    setIndex(((i % total) + total) % total);
  }, [total]);

  const next = useCallback(() => go(index + 1), [go, index]);
  const prev = useCallback(() => go(index - 1), [go, index]);

  useEffect(() => {
    if (paused || total <= 1) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % total), interval);
    return () => clearInterval(id);
  }, [paused, interval, total]);

  if (!total) return null;

  return (
    <div
      className={`carousel ${className}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={(e) => {
        touchStart.current = e.touches[0].clientX;
        setPaused(true);
      }}
      onTouchEnd={(e) => {
        if (touchStart.current != null) {
          const delta = e.changedTouches[0].clientX - touchStart.current;
          if (Math.abs(delta) > 40) (delta < 0 ? next : prev)();
        }
        touchStart.current = null;
        setPaused(false);
      }}
      role="region"
      aria-label="Galería de imágenes"
    >
      <div className="carousel-track" style={{ transform: `translateX(-${index * 100}%)` }}>
        {slides.map((s, i) => (
          <figure key={i} className="carousel-slide">
            <img src={s.src} alt={s.alt || `Imagen ${i + 1} de AVIOR Corporation`} loading={i === 0 ? 'eager' : 'lazy'} />
            {s.caption && (
              <figcaption>
                <span>{s.caption}</span>
                {s.sub && <small>{s.sub}</small>}
              </figcaption>
            )}
          </figure>
        ))}
      </div>

      {total > 1 && (
        <>
          <button className="carousel-btn prev" onClick={prev} aria-label="Imagen anterior">‹</button>
          <button className="carousel-btn next" onClick={next} aria-label="Imagen siguiente">›</button>
          <div className="carousel-dots" role="tablist" aria-label="Seleccionar imagen">
            {slides.map((_, i) => (
              <button
                key={i}
                role="tab"
                aria-selected={i === index}
                aria-label={`Ir a imagen ${i + 1}`}
                className={`carousel-dot ${i === index ? 'active' : ''}`}
                onClick={() => go(i)}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
