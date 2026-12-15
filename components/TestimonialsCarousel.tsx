"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "./icons";

// Composant 2 — Carrousel de témoignages : autoplay 6 s, pause au survol et
// au focus, navigation flèches + points, désactivé si prefers-reduced-motion.
export default function TestimonialsCarousel({ items, badges, interval = 6000 }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = items.length;
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const go = useCallback((i) => setIndex(((i % count) + count) % count), [count]);

  useEffect(() => {
    if (paused || count < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    timer.current = setInterval(() => setIndex((i) => (i + 1) % count), interval);
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, [paused, count, interval]);

  return (
    <div
      className="carousel"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="carousel-viewport">
        <div className="carousel-track" style={{ transform: `translateX(-${index * 100}%)` }}>
          {items.map((s, i) => (
            <div className="carousel-slide" key={i} aria-hidden={index !== i}>
              <figure className="testimonial-card">
                <span className="quote-mark" aria-hidden="true">“</span>
                <span className="stars" aria-label="5/5">
                  {[0, 1, 2, 3, 4].map((k) => (
                    <Icon key={k} name="star" size={14} />
                  ))}
                </span>
                <blockquote>{s.citation}</blockquote>
                <figcaption className="testimonial-author">
                  <span className="author-avatar" aria-hidden="true">{s.author.charAt(0)}</span>
                  <span>
                    <strong>{s.author}</strong>
                    <small>{s.detail}{s.date ? ` — ${s.date}` : ""}</small>
                  </span>
                  {badges && s.badge ? <span className={`profile-pill profile-pill-${s.badge}`}>{badges[s.badge]}</span> : null}
                </figcaption>
              </figure>
            </div>
          ))}
        </div>
      </div>

      <div className="carousel-nav">
        <button
          type="button"
          className="carousel-btn"
          onClick={() => go(index - 1)}
          aria-label="Témoignage précédent"
        >
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>
        <div className="carousel-dots" role="tablist" aria-label="Navigation du carrousel">
          {items.map((_, i) => (
            <button
              key={i}
              type="button"
              role="tab"
              aria-selected={index === i}
              aria-label={`Témoignage ${i + 1}`}
              className={`carousel-dot ${index === i ? "active" : ""}`}
              onClick={() => go(i)}
            />
          ))}
        </div>
        <button
          type="button"
          className="carousel-btn"
          onClick={() => go(index + 1)}
          aria-label="Témoignage suivant"
        >
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </div>
  );
}
