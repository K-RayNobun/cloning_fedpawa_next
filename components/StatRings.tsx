"use client";

import { useEffect, useRef, useState } from "react";

// Composant 7 — Compteurs animés + anneaux de progression SVG :
// le compteur monte de 0 à sa valeur (easing), l'anneau se remplit en or.
export default function StatRings({ stats }) {
  const ref = useRef(null);
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setArmed(true);
          io.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div className="rings-band" ref={ref}>
      <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
        <defs>
          <linearGradient id="ringGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F0C75E" />
            <stop offset="100%" stopColor="#B8952B" />
          </linearGradient>
        </defs>
      </svg>
      {stats.map((s, i) => (
        <RingItem key={i} stat={s} armed={armed} />
      ))}
    </div>
  );
}

function RingItem({ stat, armed }) {
  const { value, suffix = "", prefix = "", label, pct = 0.75 } = stat;
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!armed) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDisplay(value);
      return;
    }
    const t0 = performance.now();
    const dur = 1600;
    let raf;
    const tick = (now) => {
      const p = Math.min(1, (now - t0) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(Math.round(value * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [armed, value]);

  const circumference = 2 * Math.PI * 50; // r = 50
  const offset = circumference * (1 - (armed ? pct : 0));

  return (
    <div className="ring-item">
      <div className="ring-svg">
        <svg viewBox="0 0 120 120" width="120" height="120" aria-hidden="true">
          <circle className="ring-track" cx="60" cy="60" r="50" />
          <circle
            className="ring-bar"
            cx="60"
            cy="60"
            r="50"
            style={{ strokeDashoffset: offset }}
          />
        </svg>
        <span className="ring-value">
          {prefix}
          {display.toLocaleString("fr-FR")}
          {suffix}
        </span>
      </div>
      <span className="ring-label">{label}</span>
    </div>
  );
}
